# Real-Time AI Proctoring System Documentation

This folder `AI_Proctoring_JSP_Project` contains all the generated files needed to enhance your existing JSP/Servlet-based online exam project with real-time AI proctoring features.

### A) Project Architecture
This system utilizes a **Hybrid Client-Server AI Architecture**:
1. **Client-Side (takeExam.jsp)**: Employs `face-api.js` (TensorFlow.js underneath) directly in the browser to handle Face Detection, Multiple Faces, and Identity Mismatch. This drastically reduces server load.
2. **Server-Side (Java Servlets)**:
   - `LogViolationServlet`: Receives alerts and warning counts in real-time.
   - `SaveSnapshotServlet`: Accepts Base64 compressed frames to store at `/snapshots/` for faculty viewing.
   - `GetLiveProctorDataServlet`: Allows the faculty dashboard to AJAX poll active exam statuses.
   - `RegisterFaceServlet`: (Optional DB Storage) Stores the base reference face descriptor during the start of the exam.
3. **Faculty Live Monitoring (facultyLiveMonitoring.jsp)**: Polls the Java server every 3 seconds to display the live statuses of all students currently mapped to `active_exam_sessions`.

### B) MySQL Setup
Run `database_schema.sql` completely on your MySQL database (`onlineexam`). Update the database URL, username (`root`), and password (`password`) directly inside the servlets where `DriverManager.getConnection()` is declared.

### G) Folder Structure (Eclipse Dynamic Web Project)
To merge this into your Eclipse IDE project, copy the provided structure exactly:

```text
/YourEclipseProject
 ├── WebContent/
 │    ├── takeExam.jsp                 (Replaces/Updates your old takeExam view)
 │    ├── facultyLiveMonitoring.jsp    (New page for Faculty)
 │    ├── images/
 │    │    └── avatar-placeholder.png  (Use any placeholder image here)
 │    ├── js/
 │    │    └── face-api.min.js         (Crucial: See Deployment Notes below)
 │    ├── models/                      (Crucial: Face API models directory)
 │    ├── snapshots/                   (Created by servlet, make sure folder exist/perms are set)
 │    └── WEB-INF/
 │         └── web.xml                 (Add our servlet mappings)
 ├── src/com/onlineexam/servlet/
 │    ├── LogViolationServlet.java
 │    ├── SaveSnapshotServlet.java
 │    ├── GetLiveProctorDataServlet.java
 │    └── RegisterFaceServlet.java
```

### H) Deployment Notes

#### 1. Downloading `face-api.js` Models
Because AI models are large static files, they are not bundled in this response text, but they are essential!
1. Go to the official repository: `https://github.com/justadudewhohacks/face-api.js/tree/master/weights`
2. Download these specific files into your `WebContent/models/` folder:
   - `tiny_face_detector_model-weights_manifest.json`
   - `tiny_face_detector_model-shard1`
   - `face_landmark_68_model-weights_manifest.json`
   - `face_landmark_68_model-shard1`
   - `face_recognition_model-weights_manifest.json`
   - `face_recognition_model-shard1`
   - `face_recognition_model-shard2`
3. Download the actual face-api.min.js from: `https://github.com/justadudewhohacks/face-api.js/tree/master/dist` and place it in `WebContent/js/face-api.min.js`.

#### 2. Running on Tomcat
Once the structure is matched, you can Build/Run the project on Apache Tomcat from Eclipse. Let the IDE compile `.java` to `WEB-INF/classes`. Start Tomcat. 

* **Webcam Permissions**: Chrome requires `localhost` OR `https://` to allow Webcam access. Testing locally on `http://localhost:8080/YourProject` is fine, but in production, you *must* use SSL (`https://`).

#### 3. Warning Thresholds / Auto-submit
In `takeExam.jsp`:
```javascript
const MAX_WARNINGS = 5;
```
It leverages existing `<form id="exam-form" action="SubmitExamServlet">` so when the threshold hits, it triggers `.submit()`, behaving exactly like standard student submission. 
