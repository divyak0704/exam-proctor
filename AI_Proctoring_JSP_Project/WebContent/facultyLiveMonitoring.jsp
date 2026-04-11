<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Faculty Live Monitoring Dashboard</title>
<style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f6f9; margin: 0; padding: 20px; }
    h2 { color: #333; text-align: center; }
    .grid-container { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; padding: 20px; }
    .student-card { background: white; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); overflow: hidden; display: flex; flex-direction: column; }
    .student-card img { width: 100%; height: 200px; object-fit: cover; background-color: #eee; }
    .card-content { padding: 15px; }
    .card-content h3 { margin: 0 0 10px 0; font-size: 18px; }
    .status-badge { display: inline-block; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; margin-right: 5px; margin-bottom: 5px; }
    .status-ok { background-color: #d4edda; color: #155724; }
    .status-warning { background-color: #fff3cd; color: #856404; }
    .status-danger { background-color: #f8d7da; color: #721c24; }
    .info-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
    .info-label { color: #666; font-weight: bold; }
</style>
<script>
    function fetchLiveStatus() {
        fetch('GetLiveProctorDataServlet')
            .then(response => response.json())
            .then(data => {
                const container = document.getElementById('studentsContainer');
                container.innerHTML = '';
                
                if (data.length === 0) {
                    container.innerHTML = '<p style="text-align:center; width: 100%;">No active exams currently.</p>';
                    return;
                }

                data.forEach(student => {
                    const card = document.createElement('div');
                    card.className = 'student-card';
                    
                    // Determine Badge Colors
                    let faceBadgeClass = 'status-ok';
                    if (student.face_status === 'Face Missing') faceBadgeClass = 'status-warning';
                    else if (student.face_status === 'Multiple Faces') faceBadgeClass = 'status-danger';

                    let idBadgeClass = student.identity_status === 'Mismatch' ? 'status-danger' : 'status-ok';
                    let warningBadgeClass = student.warning_count > 3 ? 'status-danger' : (student.warning_count > 0 ? 'status-warning' : 'status-ok');

                    card.innerHTML = `
                        <img src="\${student.latest_snapshot || 'images/avatar-placeholder.png'}" alt="Student Snapshot" onerror="this.src='images/avatar-placeholder.png';">
                        <div class="card-content">
                            <h3>User ID: \${student.user_id} <span style="font-size: 14px; color: #666; font-weight: normal;">(Exam: \${student.exam_id})</span></h3>
                            
                            <div class="info-row">
                                <span class="info-label">Face Status:</span>
                                <span class="status-badge \${faceBadgeClass}">\${student.face_status}</span>
                            </div>
                            
                            <div class="info-row">
                                <span class="info-label">Identity:</span>
                                <span class="status-badge \${idBadgeClass}">\${student.identity_status}</span>
                            </div>
                            
                            <div class="info-row">
                                <span class="info-label">Warnings:</span>
                                <span class="status-badge \${warningBadgeClass}">\${student.warning_count}</span>
                            </div>
                            
                            <div class="info-row">
                                <span class="info-label" style="font-size: 12px;">Last Updated: \${new Date(student.last_updated).toLocaleTimeString()}</span>
                            </div>
                        </div>
                    `;
                    container.appendChild(card);
                });
            })
            .catch(error => console.error('Error fetching data:', error));
    }

    // Refresh every 3 seconds
    setInterval(fetchLiveStatus, 3000);
    window.onload = fetchLiveStatus;
</script>
</head>
<body>

    <h2>Live Proctoring Dashboard</h2>
    <div id="studentsContainer" class="grid-container">
        <!-- Student cards will be injected here via AJAX -->
        <p style="text-align:center; width: 100%;">Loading active exams...</p>
    </div>

</body>
</html>
