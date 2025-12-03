const videoElement = document.getElementsByClassName('input_video')[0];
const canvasElement = document.getElementsByClassName('output_canvas')[0];
const canvasCtx = canvasElement.getContext('2d');
const repCountElement = document.getElementById('rep-count');
const feedbackElement = document.getElementById('feedback');
const startBtn = document.getElementById('start-btn');
const resetBtn = document.getElementById('reset-btn');

let count = 0;
let stage = "down"; // "up" or "down"
let camera = null;
let isRunning = false;
let lastFeedbackTime = 0;

// Voice Feedback Setup
const synth = window.speechSynthesis;

function speak(text) {
    if (synth.speaking) return;
    const utterThis = new SpeechSynthesisUtterance(text);
    utterThis.rate = 1.0;
    synth.speak(utterThis);
}

// Get exercise type from URL
const urlParams = new URLSearchParams(window.location.search);
const exerciseType = urlParams.get('type') || 'jumpingjack'; // Default

// Update Title based on exercise
if (document.querySelector('h1')) {
    const titleMap = {
        'jumpingjack': 'Jumping Jack Counter',
        'squat': 'Squat Counter',
        'bicep': 'Bicep Curl Counter'
    };
    const pTag = document.querySelector('header p');
    if (pTag && titleMap[exerciseType]) {
        pTag.innerText = titleMap[exerciseType];
    }
}

// Calculate angle between three points
function calculateAngle(a, b, c) {
    const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
    let angle = Math.abs(radians * 180.0 / Math.PI);
    if (angle > 180.0) angle = 360 - angle;
    return angle;
}

function onResults(results) {
    if (!results.poseLandmarks) return;

    // Draw landmarks
    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);

    // Draw connectors and landmarks
    drawConnectors(canvasCtx, results.poseLandmarks, POSE_CONNECTIONS,
        { color: '#00FF00', lineWidth: 4 });
    drawLandmarks(canvasCtx, results.poseLandmarks,
        { color: '#FF0000', lineWidth: 2 });

    const landmarks = results.poseLandmarks;
    const currentTime = new Date().getTime() / 1000;

    // --- LOGIC SWITCH ---
    if (exerciseType === 'jumpingjack') {
        const leftShoulder = landmarks[11];
        const leftHip = landmarks[23];
        const leftAnkle = landmarks[27];
        const leftWrist = landmarks[15];
        const rightShoulder = landmarks[12];
        const rightHip = landmarks[24];
        const rightAnkle = landmarks[28];
        const rightWrist = landmarks[16];

        if (leftShoulder.visibility > 0.5 && rightShoulder.visibility > 0.5) {
            const leftArmAngle = calculateAngle(leftHip, leftShoulder, leftWrist);
            const rightArmAngle = calculateAngle(rightHip, rightShoulder, rightWrist);
            const leftLegAngle = calculateAngle(leftShoulder, leftHip, leftAnkle);
            const rightLegAngle = calculateAngle(rightShoulder, rightHip, rightAnkle);

            if (leftArmAngle > 150 && rightArmAngle > 150 && leftLegAngle > 150 && rightLegAngle > 150) {
                stage = "up";
                feedbackElement.innerText = "Good job!";
                feedbackElement.style.color = "#22c55e";
            } else if (leftArmAngle < 70 && rightArmAngle < 70 && leftLegAngle < 120 && rightLegAngle < 120) {
                if (stage === "up") {
                    stage = "down";
                    count++;
                    repCountElement.innerText = count;
                    feedbackElement.innerText = "One rep completed";
                    feedbackElement.style.color = "#22c55e";
                    if (currentTime - lastFeedbackTime > 1.5) {
                        speak("One");
                        lastFeedbackTime = currentTime;
                    }
                }
            } else {
                feedbackElement.innerText = "Try to extend arms and legs properly";
                feedbackElement.style.color = "#ef4444";
                if (currentTime - lastFeedbackTime > 2) {
                    speak("Incorrect posture");
                    lastFeedbackTime = currentTime;
                }
            }
        }
    } else if (exerciseType === 'squat') {
        // --- SQUAT LOGIC ---
        const leftHip = landmarks[23];
        const leftKnee = landmarks[25];
        const leftAnkle = landmarks[27];
        const rightHip = landmarks[24];
        const rightKnee = landmarks[26];
        const rightAnkle = landmarks[28];

        if (leftHip.visibility > 0.5 && rightHip.visibility > 0.5) {
            const leftKneeAngle = calculateAngle(leftHip, leftKnee, leftAnkle);
            const rightKneeAngle = calculateAngle(rightHip, rightKnee, rightAnkle);

            // Average knee angle
            const avgAngle = (leftKneeAngle + rightKneeAngle) / 2;

            if (avgAngle < 90) { // Deep squat
                stage = "down";
                feedbackElement.innerText = "Hold it!";
                feedbackElement.style.color = "#22c55e";
            } else if (avgAngle > 160) { // Standing up
                if (stage === "down") {
                    stage = "up";
                    count++;
                    repCountElement.innerText = count;
                    feedbackElement.innerText = "Good Squat!";
                    feedbackElement.style.color = "#22c55e";
                    speak(count.toString());
                }
                feedbackElement.innerText = "Squat Down";
                feedbackElement.style.color = "#eab308";
            }
        }
    } else if (exerciseType === 'bicep') {
        // --- BICEP CURL LOGIC ---
        const leftShoulder = landmarks[11];
        const leftElbow = landmarks[13];
        const leftWrist = landmarks[15];

        if (leftShoulder.visibility > 0.5) {
            const angle = calculateAngle(leftShoulder, leftElbow, leftWrist);

            if (angle > 160) { // Arm straight
                stage = "down";
                feedbackElement.innerText = "Curl Up";
                feedbackElement.style.color = "#eab308";
            } else if (angle < 30) { // Arm curled
                if (stage === "down") {
                    stage = "up";
                    count++;
                    repCountElement.innerText = count;
                    feedbackElement.innerText = "Good Curl!";
                    feedbackElement.style.color = "#22c55e";
                    speak(count.toString());
                }
                feedbackElement.innerText = "Release";
                feedbackElement.style.color = "#eab308";
            }
        }
    }

    canvasCtx.restore();
}

const pose = new Pose({
    locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
    }
});

pose.setOptions({
    modelComplexity: 1,
    smoothLandmarks: true,
    enableSegmentation: false,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5
});

pose.onResults(onResults);

function startCamera() {
    if (isRunning) return;
    isRunning = true;
    startBtn.innerText = "Running...";
    startBtn.disabled = true;

    camera = new Camera(videoElement, {
        onFrame: async () => {
            await pose.send({ image: videoElement });
        },
        width: 1280,
        height: 720
    });
    camera.start();
}

function resetCounter() {
    count = 0;
    repCountElement.innerText = "0";
    feedbackElement.innerText = "Stand Back";
    stage = "down";
}

if (videoElement) {
    videoElement.addEventListener('loadeddata', () => {
        canvasElement.width = videoElement.videoWidth;
        canvasElement.height = videoElement.videoHeight;
    });

    startBtn.addEventListener('click', startCamera);
    resetBtn.addEventListener('click', resetCounter);
} else {
    console.log("No video element found. Camera logic disabled.");
}
