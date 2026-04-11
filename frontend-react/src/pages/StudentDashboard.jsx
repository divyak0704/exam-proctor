import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { attemptAPI, examAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [attempts, setAttempts] = useState([]);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [attRes, examRes] = await Promise.all([attemptAPI.getMyAttempts(), examAPI.getAll()]);
      if (attRes.data.success) setAttempts(attRes.data.data);
      if (examRes.data.success) setExams(examRes.data.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  const submitted = attempts.filter(a => a.status === 'SUBMITTED');
  const avgScore = submitted.length > 0 ? (submitted.reduce((s, a) => s + a.percentage, 0) / submitted.length).toFixed(1) : 0;

  return (
    <div className="dashboard-layout">
      <div className="sidebar">
        <Link to="/student/dashboard" className="active"><span className="icon">📊</span> Dashboard</Link>
        <Link to="/student/exams"><span className="icon">📝</span> Available Exams</Link>
      </div>
      <div className="main-content">
        <div className="page-header">
          <div>
            <h1>Welcome, {user?.fullName} 👋</h1>
            <p>Student ID: {user?.userId}</p>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.15)' }}>📝</div>
            <div>
              <div className="stat-value">{exams.length}</div>
              <div className="stat-label">Available Exams</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)' }}>✅</div>
            <div>
              <div className="stat-value">{submitted.length}</div>
              <div className="stat-label">Completed Exams</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(14,165,233,0.15)' }}>📈</div>
            <div>
              <div className="stat-value">{avgScore}%</div>
              <div className="stat-label">Average Score</div>
            </div>
          </div>
        </div>

        <h2 style={{ marginBottom: '1rem' }}>Recent Exam Attempts</h2>
        {attempts.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--gray-light)', marginBottom: '1rem' }}>No exam attempts yet.</p>
            <Link to="/student/exams" className="btn btn-primary">Browse Available Exams</Link>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Exam (ID)</th>
                  <th>Topic</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th>Status</th>
                  <th>Risk</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map(a => (
                  <tr key={a.id}>
                    <td>
                      <div style={{ fontWeight: '600' }}>{a.examTitle}</div>
                      <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{a.examIdStr}</span>
                    </td>
                    <td>{a.topicName || '-'}</td>
                    <td>{a.totalScore}/{a.maxScore}</td>
                    <td>{a.percentage?.toFixed(1)}%</td>
                    <td><span className={`badge ${a.status === 'SUBMITTED' ? 'badge-success' : 'badge-warning'}`}>{a.status}</span></td>
                    <td>
                      <span className={`badge ${a.riskScore < 20 ? 'badge-success' : a.riskScore < 50 ? 'badge-warning' : 'badge-danger'}`}>
                        {a.riskScore} Points
                      </span>
                    </td>
                    <td>
                      {a.status === 'SUBMITTED' && <Link to={`/student/result/${a.id}`} className="btn btn-sm btn-secondary">View Result</Link>}
                    </td>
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
