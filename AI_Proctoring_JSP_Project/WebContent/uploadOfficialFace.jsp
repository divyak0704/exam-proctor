<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Admin - Upload Official Student Face</title>
<style>
    body { font-family: Arial, sans-serif; padding: 20px; background: #f9f9f9; }
    .container { max-width: 600px; margin: 0 auto; background: #fff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
    h2 { color: #0056b3; }
    input[type="text"], input[type="file"] { width: 100%; padding: 10px; margin: 10px 0; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; }
    button { width: 100%; padding: 12px; background: #0056b3; color: white; border: none; border-radius: 4px; font-size: 16px; cursor: pointer; }
    button:hover { background: #004494; }
    video, img { width: 100%; max-width: 300px; display: block; margin: 10px auto; border: 1px solid #ddd; border-radius: 4px; }
    #status { margin-top: 15px; font-weight: bold; text-align: center; }
</style>
<script defer src="js/face-api.min.js"></script>
</head>
<body>
    <div class="container">
        <h2>Upload Official Student Face</h2>
        <p>This image will be stored as the trusted reference. The student cannot change it.</p>
        
        <label>Student User ID (e.g., 101):</label>
        <input type="text" id="userIdInput" value="101" />

        <label>Select Image File:</label>
        <input type="file" id="imageUpload" accept="image/*" />
        
        <img id="imagePreview" style="display:none;" />
        
        <button id="btn-process" onclick="processImage()" disabled>Wait, Loading AI Models...</button>
        <div id="status"></div>
    </div>

<script>
    window.onload = async () => {
        const btn = document.getElementById('btn-process');
        const status = document.getElementById('status');
        try {
            status.innerText = "Loading AI Models...";
            await faceapi.nets.tinyFaceDetector.loadFromUri('models');
            await faceapi.nets.faceLandmark68Net.loadFromUri('models');
            await faceapi.nets.faceRecognitionNet.loadFromUri('models');
            status.innerText = "AI Models Loaded. Ready.";
            btn.innerText = "Upload & Set as Official Reference";
            btn.disabled = false;
        } catch (e) {
            status.innerText = "Error loading models.";
            status.style.color = "red";
        }
    };

    const imageUpload = document.getElementById('imageUpload');
    const imagePreview = document.getElementById('imagePreview');

    imageUpload.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = function (e) {
                imagePreview.src = e.target.result;
                imagePreview.style.display = 'block';
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    });

    async function processImage() {
        const userId = document.getElementById('userIdInput').value;
        const status = document.getElementById('status');
        
        if (!imagePreview.src || imagePreview.style.display === 'none') {
            alert("Please select an image first.");
            return;
        }
        
        if (!userId) {
            alert("Please enter a User ID.");
            return;
        }

        status.innerText = "Analyzing Face...";
        status.style.color = "blue";

        // Create an Image element for face-api
        const img = new Image();
        img.src = imagePreview.src;
        img.onload = async () => {
            const detections = await faceapi.detectSingleFace(img, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks().withFaceDescriptor();
            
            if (!detections) {
                status.innerText = "❌ No face detected in the image. Please upload a clear photo.";
                status.style.color = "red";
                return;
            }

            status.innerText = "Face detected! Saving as official reference...";
            
            const descStr = JSON.stringify(Array.from(detections.descriptor));
            
            const fd = new URLSearchParams();
            fd.append('user_id', userId);
            fd.append('descriptor', descStr);
            
            fetch('RegisterFaceServlet', { method: 'POST', body: fd })
                .then(res => res.json())
                .then(data => {
                    if (data.status === 'success') {
                        status.innerText = "✅ Trusted reference face successfully saved for user " + userId;
                        status.style.color = "green";
                    } else {
                        status.innerText = "❌ Server error saving face.";
                        status.style.color = "red";
                    }
                })
                .catch(err => {
                    status.innerText = "❌ Error uploading face: " + err.message;
                    status.style.color = "red";
                });
        };
    }
</script>
</body>
</html>
