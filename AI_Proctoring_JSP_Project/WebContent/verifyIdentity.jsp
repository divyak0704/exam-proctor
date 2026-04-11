<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ page import="java.sql.*" %>
<%
    int userId = (session.getAttribute("user_id") != null) ? (Integer)session.getAttribute("user_id") : 101; 
    String examId = request.getParameter("exam_id");
    
    String storedDescriptor = null;
    try {
        Class.forName("com.mysql.cj.jdbc.Driver");
        Connection con = DriverManager.getConnection("jdbc:mysql://localhost:3306/onlineexam", "root", "password");
        PreparedStatement ps = con.prepareStatement("SELECT face_descriptor FROM student_face_reference WHERE user_id=?");
        ps.setInt(1, userId);
        ResultSet rs = ps.executeQuery();
        if(rs.next()){
            storedDescriptor = rs.getString("face_descriptor");
        }
        con.close();
    } catch(Exception e) { e.printStackTrace(); }
%>
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Verify Identity - AI Proctoring</title>
<style>
    body { font-family: Arial, sans-serif; text-align: center; padding-top: 50px; background: #f4f4f4; }
    .container { max-width: 600px; margin: 0 auto; background: #fff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); }
    h2 { color: #333; }
    #video-element { width: 100%; border: 2px solid #ddd; border-radius: 8px; margin-top: 20px; background: #000; }
    .status { margin-top: 20px; padding: 15px; font-weight: bold; border-radius: 5px; font-size: 18px; display: none; }
    .status-ok { background: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
    .status-error { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
</style>
<script defer src="js/face-api.min.js"></script>
</head>
<body>
    <div class="container">
        <h2>Identity Verification</h2>
        <p>Please look at the camera to verify your identity against the official college records.</p>
        
        <% if (storedDescriptor == null) { %>
            <div class="status status-error" style="display: block;">
                ❌ No official reference face found! <br> Please contact Faculty/Admin to upload your trusted reference face.
            </div>
        <% } else { %>
            <video id="video-element" autoplay muted></video>
            <div id="status-msg" class="status">Initializing AI Models...</div>
            <p id="progress-text" style="color: #666; margin-top: 10px;">Please wait...</p>
        <% } %>
    </div>

<script>
    const storedDescriptorStr = '<%= storedDescriptor != null ? storedDescriptor : "" %>';
    const examId = '<%= examId != null ? examId : "1001" %>';
    
    if (storedDescriptorStr) {
        let referenceDescriptor = null;
        try {
            const arr = JSON.parse(storedDescriptorStr);
            referenceDescriptor = new Float32Array(arr);
        } catch(e) {
            console.error("Failed to parse stored descriptor", e);
        }

        const video = document.getElementById('video-element');
        const statusMsg = document.getElementById('status-msg');
        const progressText = document.getElementById('progress-text');

        window.onload = async () => {
            statusMsg.style.display = 'block';
            statusMsg.className = 'status';
            statusMsg.innerText = "Loading AI Face Models...";
            
            try {
                await faceapi.nets.tinyFaceDetector.loadFromUri('models');
                await faceapi.nets.faceLandmark68Net.loadFromUri('models');
                await faceapi.nets.faceRecognitionNet.loadFromUri('models');
                
                progressText.innerText = "Models loaded. Starting camera...";
                startCamera();
            } catch (err) {
                statusMsg.className = 'status status-error';
                statusMsg.innerText = "❌ Error loading AI Models. Check console.";
                progressText.innerText = "";
            }
        };

        function startCamera() {
            navigator.mediaDevices.getUserMedia({ video: true })
                .then(stream => {
                    video.srcObject = stream;
                    progressText.innerText = "Analyzing your face... Please hold still and look at the camera.";
                    setTimeout(verifyFace, 2000); // Give 2 seconds for camera to adjust exposure
                })
                .catch(err => {
                    statusMsg.className = 'status status-error';
                    statusMsg.innerText = "❌ Camera Access Denied! Cannot verify identity.";
                    progressText.innerText = "";
                });
        }

        async function verifyFace() {
            if (!referenceDescriptor) {
                statusMsg.className = 'status status-error';
                statusMsg.innerText = "❌ Invalid Reference Face Data in DB.";
                return;
            }

            const detections = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks().withFaceDescriptor();
            
            if (!detections) {
                statusMsg.className = 'status status-error';
                statusMsg.innerText = "❌ No face detected. Please ensure good lighting and try again.";
                progressText.innerText = "Retrying in 3 seconds...";
                setTimeout(verifyFace, 3000);
                return;
            }

            const distance = faceapi.euclideanDistance(referenceDescriptor, detections.descriptor);
            console.log("Face distance:", distance);

            if (distance <= 0.5) { // Threshold for match (adjust if needed, 0.4 - 0.5 is typical)
                statusMsg.className = 'status status-ok';
                statusMsg.innerText = "✅ Identity Verified! Redirecting to exam...";
                progressText.innerText = "";
                
                // Set verified flag in session via a quick fetch to a basic servlet if needed, 
                // but redirecting natively works for this architecture request:
                setTimeout(() => {
                    window.location.href = "takeExam.jsp?exam_id=" + examId;
                }, 1500);

            } else {
                statusMsg.className = 'status status-error';
                statusMsg.innerText = "❌ Impersonation detected!";
                progressText.innerText = "The live face does not match the official student face. Access Blocked.";
                
                // Optionally stop video
                const stream = video.srcObject;
                if (stream) {
                    stream.getTracks().forEach(track => track.stop());
                }
            }
        }
    }
</script>

</body>
</html>
