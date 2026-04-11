import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI, attemptAPI } from '../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [flagged, setFlagged] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [statRes, flagRes] = await Promise.all([adminAPI.getDashboard(), attemptAPI.getFlagged()]);
        if (statRes.data.success) setStats(statRes.data.data);
        if (flagRes.data.success) setFlagged(flagRes.data.data);
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    loadData();
  }, []);

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div className="dashboard-layout">
      <div className="sidebar">
        <Link to="/admin/dashboard" className="active"><span className="icon">📊</span> Dashboard</Link>
        <Link to="/admin/students"><span className="icon">👥</span> Manage Students</Link>
        <Link to="/faculty/dashboard"><span className="icon">📚</span> Manage Exams</Link>
        <Link to="/faculty/questions"><span className="icon">❓</span> Question Bank</Link>
        <Link to="/faculty/create-exam"><span className="icon">📝</span> Create Exam</Link>
      </div>
      <div className="main-content">
        <div className="page-header"><h1>Admin Dashboard</h1></div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.15)' }}>👥</div>
            <div><div className="stat-value">{stats.totalStudents || 0}</div><div className="stat-label">Students</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(14,165,233,0.15)' }}>👨‍🏫</div>
            <div><div className="stat-value">{stats.totalFaculty || 0}</div><div className="stat-label">Faculty</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)' }}>📝</div>
            <div><div className="stat-value">{stats.totalExams || 0}</div><div className="stat-label">Exams</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(239,68,68,0.15)' }}>🚨</div>
            <div><div className="stat-value">{stats.flaggedAttempts || 0}</div><div className="stat-label">Flagged Attempts</div></div>
          </div>
        </div>

        <h2 style={{ marginBottom: '1rem' }}>🚨 Flagged Proctoring Reports</h2>
        {flagged.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'var(--gray-light)' }}>
            <p>No flagged attempts found. All clear! ✅</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead><tr><th>Student</th><th>Exam</th><th>Score</th><th>Risk Score</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {flagged.map(a => (
                  <tr key={a.id}>
                    <td>{a.studentName}<br/><span style={{ fontSize: '0.75rem', color: 'var(--gray)' }}>{a.studentUserId}</span></td>
                    <td>{a.examTitle}</td>
                    <td>{a.totalScore}/{a.maxScore}</td>
                    <td>
                      <span className={`badge ${a.riskScore < 20 ? 'badge-success' : a.riskScore < 50 ? 'badge-warning' : 'badge-danger'}`}>
                        {a.riskScore} pts
                      </span>
                    </td>
                    <td><span className={`badge ${a.proctoringStatus === 'NORMAL' ? 'badge-success' : a.proctoringStatus === 'HIGH_RISK' ? 'badge-danger' : 'badge-warning'}`}>
                      {a.proctoringStatus}</span></td>
                    <td><Link to={`/admin/proctoring/${a.id}`} className="btn btn-sm btn-primary">Review</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
