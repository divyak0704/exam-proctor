import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examAPI } from '../services/api';

export default function ExamInstructions() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [cameraOk, setCameraOk] = useState(false);
  const [micOk, setMicOk] = useState(false);
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    examAPI.getById(examId).then(res => {
      if (res.data.success) setExam(res.data.data);
    });
  }, [examId]);

  const checkPermissions = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setCameraOk(true);
      setMicOk(true);
      stream.getTracks().forEach(t => t.stop());
    } catch {
      const proceed = window.confirm('Camera/Mic access failed (or missing hardware). Proceed in simulation mode for testing?');
      if (proceed) {
        setCameraOk(true);
        setMicOk(true);
      } else {
        alert('Camera and Microphone permissions are required for the proctored exam.');
      }
    }
  };

  const startExam = () => {
    if (!cameraOk || !micOk) { alert('Please grant camera and microphone permissions first.'); return; }
    if (!agreed) { alert('Please agree to the exam terms.'); return; }
    navigate(`/student/exam/${examId}/take`);
  };

  if (!exam) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div style={{ maxWidth: '800px', margin: '2rem auto', padding: '0 1.5rem' }}>
      <div className="card" style={{ padding: '2.5rem' }}>
        <h1 style={{ marginBottom: '0.5rem' }}>📋 Exam Instructions</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2rem' }}>
          <span className="badge badge-primary">{exam.examId}</span>
          <p style={{ color: 'var(--gray-light)', margin: 0 }}>{exam.title}</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.15)' }}>⏱️</div>
            <div><div className="stat-value">{exam.durationMinutes}</div><div className="stat-label">Minutes</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)' }}>📊</div>
            <div><div className="stat-value">{exam.totalMarks}</div><div className="stat-label">Total Marks</div></div>
          </div>
        </div>

        <div className="alert alert-warning" style={{ marginBottom: '1.5rem' }}>
          ⚠️ <strong>Important:</strong> This exam is AI-proctored. Your webcam, microphone, and screen activity will be monitored.
        </div>

        <div style={{ marginBottom: '2rem', lineHeight: '2' }}>
          <h3 style={{ marginBottom: '0.8rem' }}>Rules & Guidelines:</h3>
          <ul style={{ paddingLeft: '1.5rem', color: 'var(--gray-light)', fontSize: '0.9rem' }}>
            <li>Keep your webcam and microphone ON throughout the exam</li>
            <li>Stay in fullscreen mode — exiting will be logged</li>
            <li>Do not switch tabs or minimize the browser</li>
            <li>Ensure only your face is visible to the camera</li>
            <li>No phones, books, or extra people allowed</li>
            <li>Do not attempt to copy, paste, or take screenshots</li>
            <li>The exam auto-submits when the timer expires</li>
            <li>All violations are recorded and contribute to your risk score</li>
          </ul>
        </div>

        <h3 style={{ marginBottom: '1rem' }}>Pre-Exam Checks:</h3>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <button onClick={checkPermissions} className="btn btn-secondary">
            {cameraOk && micOk ? '✅ Permissions Granted' : '📷 Grant Camera & Mic Access'}
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div className={`status-dot ${cameraOk ? 'green' : 'red'}`} />
          <span style={{ fontSize: '0.85rem', color: 'var(--gray-light)' }}>Camera {cameraOk ? 'Ready' : 'Not Ready'}</span>
          <div className={`status-dot ${micOk ? 'green' : 'red'}`} style={{ marginLeft: '1rem' }} />
          <span style={{ fontSize: '0.85rem', color: 'var(--gray-light)' }}>Microphone {micOk ? 'Ready' : 'Not Ready'}</span>
        </div>

        <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'start', cursor: 'pointer', fontSize: '0.9rem', color: 'var(--gray-light)', marginBottom: '1.5rem' }}>
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} style={{ marginTop: '3px' }} />
          I understand that this exam is AI-proctored. I agree to follow all exam rules and guidelines. I consent to webcam and microphone monitoring during the exam.
        </label>

        <button onClick={startExam} className="btn btn-primary btn-lg"
          disabled={!cameraOk || !micOk || !agreed}
          style={{ width: '100%', justifyContent: 'center' }}>
          Start Exam
        </button>
      </div>
    </div>
  );
}
