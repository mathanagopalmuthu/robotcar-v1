def driveRev(cm: number):
    setMotor(0 - DRIVE_SPEED, 0 - DRIVE_SPEED)
    basic.pause(Math.round(cm / CM_PER_MS))
    stopAll()
# Sensors 
def getDistance():
    return maqueenPlusV2.read_ultrasonic(DigitalPin.P13, DigitalPin.P14)
# MAIN SEQUENCE - press A to run all tasks continuously

def on_button_pressed_a():
    global dist, found, lapTimer, lapDuration
    basic.show_string("GO")
    # ── Task 1: Turn right 30 cm, then turn left 20 cm ─────────
    basic.show_number(1)
    pivotRight(30)
    basic.pause(300)
    pivotLeft(20)
    basic.pause(300)
    # ── Task 2: Forward 20 cm, then reverse 20 cm ──────────────
    basic.show_number(2)
    driveFwd(20)
    basic.pause(300)
    driveRev(20)
    basic.pause(300)
    # ── Task 3: Creep forward, sense obstacle, reverse 10 cm ────
    basic.show_number(3)
    while not (found):
        dist = getDistance()
        if dist > 0 and dist < 15:
            stopAll()
            basic.show_icon(IconNames.SKULL)
            basic.pause(400)
            driveRev(10)
            found = True
        else:
            setMotor(SLOW_SPEED, SLOW_SPEED)
            basic.pause(50)
    basic.pause(300)
    # ── Task 4: Follow circle for timed laps then stop ──────────
    # Measure one lap with a stopwatch and set lapDuration to that
    # value in milliseconds. Default 12000 = ~2 laps estimate.
    basic.show_number(4)
    lapTimer = input.running_time()
    lapDuration = 12000
    while input.running_time() - lapTimer < lapDuration:
        lineFollow()
        basic.pause(20)
    # ── Task 5: Stop ─
    stopAll()
    basic.show_icon(IconNames.NO)
    basic.show_string("DONE")
input.on_button_pressed(Button.A, on_button_pressed_a)

# ── Drive helpers ─
def driveFwd(cm2: number):
    setMotor(DRIVE_SPEED, DRIVE_SPEED)
    basic.pause(Math.round(cm2 / CM_PER_MS))
    stopAll()
# ── Line follow - 
def lineFollow():
    global L2, L1, M, R1, R2
    # Read all 5 sensors once at the top — consistent snapshot
    L2 = maqueenPlusV2.read_line_sensor_state(maqueenPlusV2.MyEnumLineSensor.SENSOR_L2)
    L1 = maqueenPlusV2.read_line_sensor_state(maqueenPlusV2.MyEnumLineSensor.SENSOR_L1)
    M = maqueenPlusV2.read_line_sensor_state(maqueenPlusV2.MyEnumLineSensor.SENSOR_M)
    R1 = maqueenPlusV2.read_line_sensor_state(maqueenPlusV2.MyEnumLineSensor.SENSOR_R1)
    R2 = maqueenPlusV2.read_line_sensor_state(maqueenPlusV2.MyEnumLineSensor.SENSOR_R2)
    if M == 1 and L1 == 0 and R1 == 0:
        maqueenPlusV2.control_motor(maqueenPlusV2.MyEnumMotor.LEFT_MOTOR,
            maqueenPlusV2.MyEnumDir.FORWARD,
            25)
        maqueenPlusV2.control_motor(maqueenPlusV2.MyEnumMotor.RIGHT_MOTOR,
            maqueenPlusV2.MyEnumDir.FORWARD,
            25)
    elif M == 1 and R1 == 1:
        maqueenPlusV2.control_motor(maqueenPlusV2.MyEnumMotor.LEFT_MOTOR,
            maqueenPlusV2.MyEnumDir.FORWARD,
            80)
        maqueenPlusV2.control_motor(maqueenPlusV2.MyEnumMotor.RIGHT_MOTOR,
            maqueenPlusV2.MyEnumDir.FORWARD,
            20)
    elif M == 1 and L1 == 1:
        maqueenPlusV2.control_motor(maqueenPlusV2.MyEnumMotor.LEFT_MOTOR,
            maqueenPlusV2.MyEnumDir.FORWARD,
            20)
        maqueenPlusV2.control_motor(maqueenPlusV2.MyEnumMotor.RIGHT_MOTOR,
            maqueenPlusV2.MyEnumDir.FORWARD,
            80)
    elif R1 == 1 or R2 == 1:
        maqueenPlusV2.control_motor(maqueenPlusV2.MyEnumMotor.LEFT_MOTOR,
            maqueenPlusV2.MyEnumDir.FORWARD,
            100)
        maqueenPlusV2.control_motor(maqueenPlusV2.MyEnumMotor.RIGHT_MOTOR,
            maqueenPlusV2.MyEnumDir.FORWARD,
            25)
    elif L1 == 1 or L2 == 1:
        maqueenPlusV2.control_motor(maqueenPlusV2.MyEnumMotor.LEFT_MOTOR,
            maqueenPlusV2.MyEnumDir.FORWARD,
            25)
        maqueenPlusV2.control_motor(maqueenPlusV2.MyEnumMotor.RIGHT_MOTOR,
            maqueenPlusV2.MyEnumDir.FORWARD,
            100)
    else:
        maqueenPlusV2.control_motor(maqueenPlusV2.MyEnumMotor.LEFT_MOTOR,
            maqueenPlusV2.MyEnumDir.FORWARD,
            25)
        maqueenPlusV2.control_motor(maqueenPlusV2.MyEnumMotor.RIGHT_MOTOR,
            maqueenPlusV2.MyEnumDir.FORWARD,
            25)
def stopAll():
    setMotor(0, 0)
    basic.pause(200)
def pivotLeft(cm3: number):
    setMotor(0 - TURN_SPEED, TURN_SPEED)
    basic.pause(Math.round(cm3 / CM_PER_MS))
    stopAll()
def pivotRight(cm4: number):
    setMotor(TURN_SPEED, 0 - TURN_SPEED)
    basic.pause(Math.round(cm4 / CM_PER_MS))
    stopAll()
# ── Motor control ─
def setMotor(left: number, right: number):
    left = max(-255, min(255, left))
    right = max(-255, min(255, right))
    if left >= 0:
        maqueenPlusV2.control_motor(maqueenPlusV2.MyEnumMotor.LEFT_MOTOR,
            maqueenPlusV2.MyEnumDir.FORWARD,
            left)
    else:
        maqueenPlusV2.control_motor(maqueenPlusV2.MyEnumMotor.LEFT_MOTOR,
            maqueenPlusV2.MyEnumDir.BACKWARD,
            0 - left)
    if right >= 0:
        maqueenPlusV2.control_motor(maqueenPlusV2.MyEnumMotor.RIGHT_MOTOR,
            maqueenPlusV2.MyEnumDir.FORWARD,
            right)
    else:
        maqueenPlusV2.control_motor(maqueenPlusV2.MyEnumMotor.RIGHT_MOTOR,
            maqueenPlusV2.MyEnumDir.BACKWARD,
            0 - right)
right2 = 0
left2 = 0
R2 = 0
R1 = 0
M = 0
L1 = 0
L2 = 0
lapDuration = 0
lapTimer = 0
dist = 0
found = False
SLOW_SPEED = 0
TURN_SPEED = 0
DRIVE_SPEED = 0
CM_PER_MS = 0
CM_PER_MS = 86 / 2000
DRIVE_SPEED = 50
TURN_SPEED = 70
SLOW_SPEED = 40
# ── Init ─
maqueenPlusV2.i2c_init()
basic.show_icon(IconNames.GHOST)