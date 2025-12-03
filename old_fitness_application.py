from flask import Flask, render_template, request, jsonify
import cv2
import mediapipe as mp
import numpy as np

app = Flask(__name__, template_folder='.', static_folder='.', static_url_path='')

# -------------------------------
# ROUTES FOR ALL WEB PAGES
# -------------------------------

@app.route('/')
def home():
    return render_template("index.html")

@app.route('/exercise-types')
def exercise_types():
    return render_template("exercise-types.html")

@app.route('/exercise')
def exercise():
    return render_template("exercise.html")

@app.route('/diet')
def diet():
    return render_template("diet.html")

@app.route('/form-check')
def form_check():
    return render_template("form-check.html")


# -------------------------------
# API FOR AI POSE DETECTION
# -------------------------------
mp_pose = mp.solutions.pose
pose = mp_pose.Pose()

@app.route('/count_jumping_jack', methods=['POST'])
def count_jumping_jack():
    """
    Receives frames and returns jumping jack count
    (You will send frames using JavaScript fetch())
    """

    try:
        file = request.files['frame']
        npimg = np.frombuffer(file.read(), np.uint8)
        img = cv2.imdecode(npimg, cv2.IMREAD_COLOR)

        results = pose.process(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))

        # Example — you can customize your logic
        if results.pose_landmarks:
            return jsonify({"landmarks_detected": True})
        else:
            return jsonify({"landmarks_detected": False})

    except Exception as e:
        return jsonify({"error": str(e)})


# -------------------------------
# RUN SERVER
# -------------------------------
if __name__ == '__main__':
    app.run(debug=True)
