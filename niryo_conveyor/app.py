from flask import Flask, render_template, request, redirect, url_for
from pyniryo import NiryoRobot, ConveyorID, ConveyorDirection
import threading

app = Flask(__name__)

ROBOT_IP = "169.254.200.200"
CONVEYOR_ID = ConveyorID.ONE

state_lock = threading.Lock()
conveyor_running = False
robot: NiryoRobot = None


def connect_robot():
    global robot
    robot = NiryoRobot(ROBOT_IP)
    robot.calibrate_auto()
    robot.update_conveyor(CONVEYOR_ID)
    print(f"Connected to robot at {ROBOT_IP}")


@app.route("/")
def home():
    return render_template("index.html", conveyor_running=conveyor_running)


@app.route("/start", methods=["POST"])
def start():
    global conveyor_running
    with state_lock:
        conveyor_running = True
        robot.run_conveyor(CONVEYOR_ID, speed=50, direction=ConveyorDirection.FORWARD)
    return redirect(url_for("home"))


@app.route("/stop", methods=["POST"])
def stop():
    global conveyor_running
    with state_lock:
        conveyor_running = False
        robot.stop_conveyor(CONVEYOR_ID)
    return redirect(url_for("home"))


if __name__ == "__main__":
    connect_robot()
    app.run(host="0.0.0.0", port=5000)
