// ════════════════════════════════════════════════════════════
//  Maqueen Plus V2 – RS Robot Car  |  Part 2 Demo
//  Fully automatic — press A once, do NOT touch robot again
// ════════════════════════════════════════════════════════════

// ── Constants ────────────────────────────────────────────────
let CM_PER_MS = 86 / 2000   // 86 cm in 2000 ms at DRIVE_SPEED — recalibrate if needed
let DRIVE_SPEED = 60
let TURN_SPEED = 70
let SLOW_SPEED = 50

// ── State variables ──────────────────────────────────────────
let dist = 0
let found = false
let lapTimer = 0
let lapDuration = 12000   // ms for line-follow — time one real lap and set this

let L2 = 0, L1 = 0, M = 0, R1 = 0, R2 = 0

// ── Init ─────────────────────────────────────────────────────
maqueenPlusV2.I2CInit()
basic.showIcon(IconNames.Ghost)

// ════════════════════════════════════════════════════════════
//  MAIN SEQUENCE — press A ONCE, step back, robot does the rest
// ════════════════════════════════════════════════════════════
input.onButtonPressed(Button.A, function () {

    // ── 5-second countdown so you can step away ──────────────
    basic.showNumber(5); basic.pause(1000)
    basic.showNumber(4); basic.pause(1000)
    basic.showNumber(3); basic.pause(1000)
    basic.showNumber(2); basic.pause(1000)
    basic.showNumber(1); basic.pause(1000)
    basic.showString("GO")

    // Reset obstacle flag so sequence is always clean
    found = false

    // ── TASK 1 ── Turn right 30 cm, then turn left 20 cm ─────
    basic.showNumber(1)

    pivotRight(30)          // Step 1: turn right 30 cm
    basic.pause(400)

    pivotLeft(20)           // Step 2: turn left 20 cm
    basic.pause(400)

    // ── TASK 2 ── Forward 20 cm, then reverse 20 cm ──────────
    basic.showNumber(2)

    driveFwd(20)            // Step 3: forward 20 cm
    basic.pause(400)

    driveRev(20)            // Step 4: reverse 20 cm
    basic.pause(400)

    // ── TASK 3 ── Creep forward until obstacle, reverse 10 cm ─
    //   The obstacle MUST already be placed in front before
    //   pressing A. The robot will find it on its own.
    basic.showNumber(3)

    found = false
    while (!found) {
        dist = getDistance()

        if (dist > 0 && dist < 15) {       // Step 5: obstacle sensed < 15 cm
            stopAll()
            basic.showIcon(IconNames.Skull)
            basic.pause(500)

            driveRev(20)                   // Step 6: reverse 10 cm automatically
            found = true
        } else {
            setMotor(SLOW_SPEED, SLOW_SPEED)   // creep forward slowly
            basic.pause(50)
        }
    }
    basic.pause(400)

    // ── TASK 4 ── Follow black circle route for timed duration ─
    //   Robot must end up near the line after Task 3 reversal.
    //   Position your start point so this happens naturally.
    basic.showNumber(4)

    lapTimer = input.runningTime()

    while (input.runningTime() - lapTimer < lapDuration) {  // Step 7: line follow
        lineFollow()
        basic.pause(20)
    }

    // ── TASK 5 ── Stop by itself ──────────────────────────────
    stopAll()                              // Step 8: fully automatic stop
    basic.showIcon(IconNames.No)
    basic.showString("DONE")
})

// ════════════════════════════════════════════════════════════
//  DRIVE HELPERS
// ════════════════════════════════════════════════════════════

function driveFwd(cm: number) {
    setMotor(DRIVE_SPEED, DRIVE_SPEED)
    basic.pause(Math.round(cm / CM_PER_MS))
    stopAll()
}

function driveRev(cm: number) {
    setMotor(0 - DRIVE_SPEED, 0 - DRIVE_SPEED)
    basic.pause(Math.round(cm / CM_PER_MS))
    stopAll()
}

function pivotRight(cm: number) {
    setMotor(TURN_SPEED, 0 - TURN_SPEED)
    basic.pause(Math.round(cm / CM_PER_MS))
    stopAll()
}

function pivotLeft(cm: number) {
    setMotor(0 - TURN_SPEED, TURN_SPEED)
    basic.pause(Math.round(cm / CM_PER_MS))
    stopAll()
}

function stopAll() {
    setMotor(0, 0)
    basic.pause(200)
}

// ════════════════════════════════════════════════════════════
//  MOTOR CONTROL
// ════════════════════════════════════════════════════════════

function setMotor(left: number, right: number) {
    left = Math.max(-255, Math.min(255, left))
    right = Math.max(-255, Math.min(255, right))

    if (left >= 0) {
        maqueenPlusV2.controlMotor(maqueenPlusV2.MyEnumMotor.LeftMotor,
            maqueenPlusV2.MyEnumDir.Forward, left)
    } else {
        maqueenPlusV2.controlMotor(maqueenPlusV2.MyEnumMotor.LeftMotor,
            maqueenPlusV2.MyEnumDir.Backward, 0 - left)
    }

    if (right >= 0) {
        maqueenPlusV2.controlMotor(maqueenPlusV2.MyEnumMotor.RightMotor,
            maqueenPlusV2.MyEnumDir.Forward, right)
    } else {
        maqueenPlusV2.controlMotor(maqueenPlusV2.MyEnumMotor.RightMotor,
            maqueenPlusV2.MyEnumDir.Backward, 0 - right)
    }
}

// ════════════════════════════════════════════════════════════
//  ULTRASONIC SENSOR
// ════════════════════════════════════════════════════════════

function getDistance(): number {
    return maqueenPlusV2.readUltrasonic(DigitalPin.P13, DigitalPin.P14)
}

// ════════════════════════════════════════════════════════════
//  LINE FOLLOWER  (5-sensor priority cascade)
// ════════════════════════════════════════════════════════════

function lineFollow() {
    L2 = maqueenPlusV2.readLineSensorState(maqueenPlusV2.MyEnumLineSensor.SensorL2)
    L1 = maqueenPlusV2.readLineSensorState(maqueenPlusV2.MyEnumLineSensor.SensorL1)
    M = maqueenPlusV2.readLineSensorState(maqueenPlusV2.MyEnumLineSensor.SensorM)
    R1 = maqueenPlusV2.readLineSensorState(maqueenPlusV2.MyEnumLineSensor.SensorR1)
    R2 = maqueenPlusV2.readLineSensorState(maqueenPlusV2.MyEnumLineSensor.SensorR2)

    if (  L1 == 0 && R1 == 0) {
        // Centred — straight ahead
        maqueenPlusV2.controlMotor(maqueenPlusV2.MyEnumMotor.LeftMotor,
            maqueenPlusV2.MyEnumDir.Forward, 30)
        maqueenPlusV2.controlMotor(maqueenPlusV2.MyEnumMotor.RightMotor,
            maqueenPlusV2.MyEnumDir.Forward, 30)

    } else if (M == 1 && R1 == 1) {
        // Drifting right — correct left
        maqueenPlusV2.controlMotor(maqueenPlusV2.MyEnumMotor.LeftMotor,
            maqueenPlusV2.MyEnumDir.Forward, 80)
        maqueenPlusV2.controlMotor(maqueenPlusV2.MyEnumMotor.RightMotor,
            maqueenPlusV2.MyEnumDir.Forward, 20)
    } else if ( R2 == 1) {
        
        maqueenPlusV2.controlMotor(maqueenPlusV2.MyEnumMotor.LeftMotor,
            maqueenPlusV2.MyEnumDir.Forward, 80)
        maqueenPlusV2.controlMotor(maqueenPlusV2.MyEnumMotor.RightMotor,
            maqueenPlusV2.MyEnumDir.Forward, 0)
    } else if (L2 == 1) {

            maqueenPlusV2.controlMotor(maqueenPlusV2.MyEnumMotor.LeftMotor,
                maqueenPlusV2.MyEnumDir.Forward, 0)
            maqueenPlusV2.controlMotor(maqueenPlusV2.MyEnumMotor.RightMotor,
                maqueenPlusV2.MyEnumDir.Forward, 80)

    } else if (M == 1 && L1 == 1) {
        // Drifting left — correct right
        maqueenPlusV2.controlMotor(maqueenPlusV2.MyEnumMotor.LeftMotor,
            maqueenPlusV2.MyEnumDir.Forward, 20)
        maqueenPlusV2.controlMotor(maqueenPlusV2.MyEnumMotor.RightMotor,
            maqueenPlusV2.MyEnumDir.Forward, 80)

    } else if (R1 == 1 || R2 == 1) {
        // Hard right drift — sharp left correction
        maqueenPlusV2.controlMotor(maqueenPlusV2.MyEnumMotor.LeftMotor,
            maqueenPlusV2.MyEnumDir.Forward, 100)
        maqueenPlusV2.controlMotor(maqueenPlusV2.MyEnumMotor.RightMotor,
            maqueenPlusV2.MyEnumDir.Forward, 20)

    } else if (L1 == 1 || L2 == 1) {
        // Hard left drift — sharp right correction
        maqueenPlusV2.controlMotor(maqueenPlusV2.MyEnumMotor.LeftMotor,
            maqueenPlusV2.MyEnumDir.Forward, 20)
        maqueenPlusV2.controlMotor(maqueenPlusV2.MyEnumMotor.RightMotor,
            maqueenPlusV2.MyEnumDir.Forward, 100)

    } else {
        // No line — crawl forward to search for it
        maqueenPlusV2.controlMotor(maqueenPlusV2.MyEnumMotor.LeftMotor,
            maqueenPlusV2.MyEnumDir.Forward, 25)
        maqueenPlusV2.controlMotor(maqueenPlusV2.MyEnumMotor.RightMotor,
            maqueenPlusV2.MyEnumDir.Forward, 25)
    }
}