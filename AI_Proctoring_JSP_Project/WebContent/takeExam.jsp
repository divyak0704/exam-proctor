<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
    <%@ page import="java.sql.*" %>
        <% int userId=(session.getAttribute("user_id") !=null) ? (Integer)session.getAttribute("user_id") : 101; int
            examId=(request.getParameter("exam_id") !=null) ? Integer.parseInt(request.getParameter("exam_id")) : 1001;
            String storedDescriptor=null; try { Class.forName("com.mysql.cj.jdbc.Driver"); Connection
            con=DriverManager.getConnection("jdbc:mysql://localhost:3306/onlineexam", "root" , "password" );
            PreparedStatement ps=con.prepareStatement("SELECT face_descriptor FROM student_face_reference WHERE
            user_id=?"); ps.setInt(1, userId); ResultSet rs=ps.executeQuery(); if(rs.next()){
            storedDescriptor=rs.getString("face_descriptor"); } con.close(); } catch(Exception e) { e.printStackTrace();
            } // Safety check: if somehow a student bypasses verifyIdentity.jsp and reaches here without a face if
            (storedDescriptor==null) { response.sendRedirect("verifyIdentity.jsp?exam_id=" + examId);
        return;
    }
%>
<!DOCTYPE html>
<html>
<head>
<meta charset=" UTF-8">
            <title>Take Exam - Protected by AI Proctoring</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 20px;
                }

                /* Proctoring UI */
                #proctor-container {
                    position: fixed;
                    top: 10px;
                    right: 10px;
                    width: 200px;
                    background: #fff;
                    border: 2px solid #ccc;
                    border-radius: 8px;
                    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.2);
                    z-index: 9999;
                    text-align: center;
                    padding: 5px;
                }

                #video-element {
                    width: 100%;
                    border-radius: 4px;
                    border: 1px solid #ddd;
                    background: #000;
                }

                #status-msg {
                    font-size: 14px;
                    font-weight: bold;
                    margin-top: 5px;
                }

                .status-ok {
                    color: green;
                }

                .status-warning {
                    color: orange;
                    animation: blinker 1s linear infinite;
                }

                .status-danger {
                    color: red;
                    animation: blinker 0.5s linear infinite;
                }

                @keyframes blinker {
                    50% {
                        opacity: 0;
                    }
                }

                #overlay-blocker {
                    display: none;
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.9);
                    z-index: 10000;
                    color: white;
                    text-align: center;
                    padding-top: 20%;
                    flex-direction: column;
                }

                /* Existing Exam UI Mock */
                .question-box {
                    background: #f9f9f9;
                    padding: 15px;
                    margin-bottom: 15px;
                    border-left: 4px solid #007bff;
                }
            </style>
            <!-- Include face-api.js -->
            <script defer src="js/face-api.min.js"></script>
            <!-- Include TensorFlow.js and COCO-SSD for object detection -->
            <script src="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs"></script>
            <script src="https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd"></script>
            </head>

            <body>

                <!-- Overlay blocker to force start exam action -->
                <div id="overlay-blocker">
                    <h2>Exam is Paused / Setup Required</h2>
                    <p id="overlay-msg">Please wait while AI Proctoring models load...</p>
                    <button id="btn-start" style="padding: 10px 20px; font-size: 18px; display:none;"
                        onclick="startProctoredExam()">Enter Fullscreen & Start Exam</button>
                </div>

                <!-- Live Proctoring Box -->
                <div id="proctor-container">
                    <video id="video-element" autoplay muted></video>
                    <div id="status-msg" class="status-warning">Initializing...</div>
                    <div style="font-size: 11px; margin-top: 5px; color:#555;">Warnings: <span
                            id="warning-count">0</span>/5</div>
                </div>

                <h1>Exam Title</h1>
                <p>Please answer the following questions. Your exam is actively recorded and monitored by AI Proctoring.
                </p>

                <!-- EXISTING EXAM FORM PRESERVED -->
                <form id="exam-form" action="SubmitExamServlet" method="POST">
                    <input type="hidden" name="user_id" id="userId" value="<%=userId%>">
                    <input type="hidden" name="exam_id" id="examId" value="<%=examId%>">

                    <div class="question-box">
                        <p>1. What is the output of 2 + 2?</p>
                        <input type="radio" name="q1" value="A"> A) 3<br>
                        <input type="radio" name="q1" value="B"> B) 4<br>
                        <input type="radio" name="q1" value="C"> C) 5
                    </div>

                    <div class="question-box">
                        <p>2. Which language is used for servlets?</p>
                        <input type="radio" name="q2" value="A"> A) Python<br>
                        <input type="radio" name="q2" value="B"> B) Java<br>
                        <input type="radio" name="q2" value="C"> C) C++
                    </div>

                    <button type="submit" id="btn-submit"
                        style="padding: 10px 20px; background: #28a745; color:#fff; border:none;">Submit Exam</button>
                </form>

                <script>
                    // --- Global Variables ---
                    const userId = document.getElementById('userId').value;
                    const examId = document.getElementById('examId').value;
                    const video = document.getElementById('video-element');
                    const statusMsg = document.getElementById('status-msg');
                    const warningSpan = document.getElementById('warning-count');
                    const overlay = document.getElementById('overlay-blocker');
                    const overlayMsg = document.getElementById('overlay-msg');

                    let isExamActive = false;
                    let warningCount = 0;
                    const MAX_WARNINGS = 5;

                    let referenceFaceDescriptor = null;
                    let faceMissingTime = 0;
                    let objectModel = null;
                    let warnedTypes = new Set();
                    const suspiciousObjects = ['cell phone', 'book', 'laptop', 'remote'];

                    const storedDescriptorStr = '<%= storedDescriptor != null ? storedDescriptor : "" %>';
                    if (storedDescriptorStr) {
                        try {
                            referenceFaceDescriptor = new Float32Array(JSON.parse(storedDescriptorStr));
                        } catch (e) { console.error("Failed to parse stored descriptor in takeExam", e); }
                    }

                    // --- 1. Initialization & AI Models Loading ---
                    window.onload = async () => {
                        overlay.style.display = 'flex';
                        try {
                            // Adjust paths based on deployment
                            await faceapi.nets.tinyFaceDetector.loadFromUri('models');
                            await faceapi.nets.faceLandmark68Net.loadFromUri('models');
                            await faceapi.nets.faceRecognitionNet.loadFromUri('models');

                            // Load COCO-SSD for object detection
                            objectModel = await cocoSsd.load();

                            overlayMsg.innerText = "Models loaded. Please grant camera access.";
                            startCamera();
                        } catch (err) {
                            overlayMsg.innerText = "Error loading AI Models. Please contact support.";
                            console.error(err);
                        }
                    };

                    function startCamera() {
                        navigator.mediaDevices.getUserMedia({ video: true })
                            .then(stream => {
                                video.srcObject = stream;
                                overlayMsg.innerText = "Camera active. Ready to start.";
                                document.getElementById('btn-start').style.display = 'inline-block';
                            })
                            .catch(err => {
                                overlayMsg.innerText = "Camera Access Denied! Cannot start exam.";
                                logViolation("CAMERA_BLOCKED", "Student denied camera access.");
                            });
                    }

                    // --- 2. Start Exam Flow ---
                    window.startProctoredExam = async function () {
                        // Enforce fullscreen
                        if (document.documentElement.requestFullscreen) {
                            try { await document.documentElement.requestFullscreen(); } catch (e) { }
                        }

                        overlayMsg.innerText = "Starting Secure Exam Session...";
                        document.getElementById('btn-start').style.display = 'none';

                        setTimeout(() => {
                            // Start Exam
                            overlay.style.display = 'none';
                            isExamActive = true;
                            statusMsg.innerText = "Face Verified";
                            statusMsg.className = "status-ok";

                            // Start loops
                            setInterval(analyzeFace, 1500); // Check face every 1.5s
                            setInterval(uploadSnapshot, 5000); // Upload snap every 5s
                        }, 1000);
                    };

                    // --- 3. Fullscreen & Tab Switch Enforcement ---
                    document.addEventListener('fullscreenchange', () => {
                        if (isExamActive && !document.fullscreenElement) {
                            handleViolation("FULLSCREEN_EXIT", "Student exited fullscreen mode.");
                            alert("WARNING: You left fullscreen mode! Your violation has been logged. Re-enter fullscreen to continue.");
                            overlay.style.display = 'flex';
                            overlayMsg.innerText = "You must be in fullscreen.";
                            document.getElementById('btn-start').style.display = 'inline-block';
                            isExamActive = false;
                        }
                    });

                    document.addEventListener('visibilitychange', () => {
                        if (isExamActive && document.visibilityState === 'hidden') {
                            handleViolation("TAB_SWITCH", "Student switched tabs or minimized browser.");
                            alert("WARNING: Tab switching is strictly prohibited!");
                        }
                    });

                    window.addEventListener('blur', () => {
                        if (isExamActive) {
                            handleViolation("WINDOW_BLUR", "Browser window lost focus.");
                        }
                    });

                    // --- 4. Continuous AI Proctoring Analysis ---
                    async function analyzeFace() {
                        if (!isExamActive || !referenceFaceDescriptor || !objectModel) return;

                        const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks().withFaceDescriptors();

                        // Object detection for suspicious items
                        const objects = await objectModel.detect(video);
                        const detectedSuspicious = objects.filter(obj => suspiciousObjects.includes(obj.class) && obj.score > 0.5);
                        if (detectedSuspicious.length > 0) {
                            const objDetails = detectedSuspicious.map(obj => obj.class + ' (' + obj.score.toFixed(2) + ')').join(', ');
                            handleViolation("SUSPICIOUS_OBJECT", "Detected suspicious objects: " + objDetails);
                        }

                        if (detections.length === 0) {
                            faceMissingTime += 1500;
                            if (faceMissingTime > 5000) { // 5 seconds grace period
                                statusMsg.innerText = "Face Missing!";
                                statusMsg.className = "status-danger";
                                handleViolation("FACE_MISSING", "No face detected for > 5 seconds.");
                                faceMissingTime = 0; // reset to avoid immediate consecutive spam
                            }
                        } else if (detections.length > 1) {
                            faceMissingTime = 0;
                            statusMsg.innerText = "Multiple Faces!";
                            statusMsg.className = "status-danger";
                            handleViolation("MULTIPLE_FACES", detections.length + " faces detected in frame.");
                        } else {
                            faceMissingTime = 0;
                            // 1 face exactly, verify identity
                            const currentDescriptor = detections[0].descriptor;
                            const distance = faceapi.euclideanDistance(referenceFaceDescriptor, currentDescriptor);

                            if (distance > 0.5) { // Threshold. Lower = stricter.
                                statusMsg.innerText = "Identity Mismatch!";
                                statusMsg.className = "status-danger";
                                handleViolation("IDENTITY_MISMATCH", "Different person detected. Distance: " + distance.toFixed(2));
                            } else {
                                statusMsg.innerText = "Face Verified";
                                statusMsg.className = "status-ok";
                            }
                        }
                    }

                    // --- 5. Handlers ---
                    function handleViolation(type, details) {
                        if (warnedTypes.has(type)) return; // Only warn once per type
                        warnedTypes.add(type);
                        warningCount++;
                        warningSpan.innerText = warningCount;
                        logViolation(type, details);
                        uploadSnapshot(); // Capture the exact moment of violation

                        if (warningCount >= MAX_WARNINGS) {
                            alert("Maximum warnings exceeded! Exam is being auto-submitted.");
                            isExamActive = false;
                            document.getElementById('exam-form').submit(); // trigger existing submit flow
                        }
                    }

                    function logViolation(type, details) {
                        const formData = new URLSearchParams();
                        formData.append("user_id", userId);
                        formData.append("exam_id", examId);
                        formData.append("violation_type", type);
                        formData.append("details", details);

                        fetch("LogViolationServlet", {
                            method: "POST",
                            body: formData,
                            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
                        }).catch(err => console.error(err));
                    }

                    // --- 6. Snapshot Upload (for Faculty Live View) ---
                    function uploadSnapshot() {
                        if (!isExamActive) return;

                        const canvas = document.createElement('canvas');
                        canvas.width = video.videoWidth;
                        canvas.height = video.videoHeight;
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

                        // compress image to lower quality for bandwidth efficiency
                        const dataURL = canvas.toDataURL('image/jpeg', 0.5);

                        const formData = new URLSearchParams();
                        formData.append("user_id", userId);
                        formData.append("exam_id", examId);
                        formData.append("image", dataURL);

                        fetch("SaveSnapshotServlet", {
                            method: "POST",
                            body: formData,
                            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
                        }).catch(err => console.error(err));
                    }
                </script>

            </body>

            </html>