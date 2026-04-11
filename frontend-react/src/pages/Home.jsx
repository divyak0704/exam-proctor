import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div>
      <section className="hero">
        <h1>AI-Powered Online Examination System</h1>
        <p>
          Secure, intelligent, and fair online exams with real-time AI proctoring.
          Browser-based face detection, object detection, audio monitoring, and comprehensive anti-cheating measures.
        </p>
        <div className="hero-buttons">
          <Link to="/register" className="btn btn-primary btn-lg">Get Started</Link>
          <Link to="/login" className="btn btn-secondary btn-lg">Login</Link>
        </div>
      </section>

      <section className="features-grid">
        <div className="feature-card">
          <div className="feature-icon" style={{ background: 'rgba(99,102,241,0.15)' }}>👁️</div>
          <h3>Face Detection & Verification</h3>
          <p>MediaPipe-powered real-time face detection ensures the correct candidate is present throughout the exam.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon" style={{ background: 'rgba(14,165,233,0.15)' }}>🔍</div>
          <h3>Object Detection</h3>
          <p>TensorFlow.js COCO-SSD model detects phones, books, and unauthorized objects in the webcam feed.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon" style={{ background: 'rgba(16,185,129,0.15)' }}>🎤</div>
          <h3>Audio Monitoring</h3>
          <p>Web Audio API detects suspicious voice activity and unexpected sounds during examinations.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon" style={{ background: 'rgba(245,158,11,0.15)' }}>🖥️</div>
          <h3>Tab & Fullscreen Monitoring</h3>
          <p>Page Visibility API and Fullscreen API ensure students stay focused on the exam window.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon" style={{ background: 'rgba(239,68,68,0.15)' }}>📊</div>
          <h3>Risk Scoring Engine</h3>
          <p>Real-time risk assessment with configurable scoring for each type of suspicious activity.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon" style={{ background: 'rgba(168,85,247,0.15)' }}>🔒</div>
          <h3>Comprehensive Security</h3>
          <p>Keyboard shortcut blocking, right-click prevention, and screenshot detection for exam integrity.</p>
        </div>
      </section>

      <footer style={{ textAlign: 'center', padding: '3rem 2rem', color: 'var(--gray)', fontSize: '0.85rem' }}>
        <p>AI-Powered Online Examination System with Automated Proctoring</p>
        <p style={{ marginTop: '0.5rem' }}>Final Year Project — Computer Science & Engineering</p>
      </footer>
    </div>
  );
}
