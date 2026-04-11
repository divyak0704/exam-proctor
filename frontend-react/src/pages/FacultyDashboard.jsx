import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { examAPI, questionAPI, attemptAPI } from '../services/api';

export default function FacultyDashboard() {
  const [exams, setExams] = useState([]);
  const [stats, setStats] = useState({ exams: 0, questions: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [examRes, qRes] = await Promise.all([examAPI.getAll(), questionAPI.getAll()]);
        if (examRes.data.success) { setExams(examRes.data.data); setStats(s => ({ ...s, exams: examRes.data.data.length })); }
        if (qRes.data.success) setStats(s => ({ ...s, questions: qRes.data.data.length }));
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    loadData();
  }, []);

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div className="dashboard-layout">
      <div className="sidebar">
        <Link to="/faculty/dashboard" className="active"><span className="icon">📊</span> Dashboard</Link>
        <Link to="/faculty/live-monitoring"><span className="icon">📡</span> Live Monitoring</Link>
        <Link to="/admin/proctoring/0"><span className="icon">🛡️</span> Proctoring Reports</Link>
        <Link to="/faculty/questions"><span className="icon">❓</span> Question Bank</Link>
        <Link to="/faculty/create-exam"><span className="icon">📝</span> Create Exam</Link>
      </div>
      <div className="main-content">
        <div className="page-header"><h1>Faculty Dashboard</h1></div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.15)' }}>📝</div>
            <div><div className="stat-value">{stats.exams}</div><div className="stat-label">Total Exams</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)' }}>❓</div>
            <div><div className="stat-value">{stats.questions}</div><div className="stat-label">Total Questions</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.15)' }}>🛡️</div>
            <div><div className="stat-value">Active</div><div className="stat-label">Proctoring</div></div>
          </div>
        </div>

        <h2 style={{ marginBottom: '1rem' }}>Managed Exams</h2>
        <div className="table-container">
          <table>
            <thead><tr><th>Exam ID</th><th>Title</th><th>Subject</th><th>Duration</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {exams.map(e => (
                <tr key={e.id}>
                  <td><span className="badge badge-primary">{e.examId}</span></td>
                  <td>{e.title}</td>
                  <td>{e.subjectName}</td>
                  <td>{e.durationMinutes} min</td>
                  <td><span className={`badge ${e.status === 'PUBLISHED' ? 'badge-success' : 'badge-info'}`}>{e.status}</span></td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    <Link to={`/admin/proctoring/0`} className="btn btn-sm btn-secondary">📋 Reports</Link>
                    <Link to="/faculty/live-monitoring" className="btn btn-sm btn-primary">📡 Live</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
