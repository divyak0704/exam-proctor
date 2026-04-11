import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { proctoringAPI, attemptAPI } from '../services/api';

export default function ProctoringReport() {
  const { attemptId } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (attemptId && attemptId !== '0') {
      proctoringAPI.getReport(attemptId).then(res => {
        if (res.data.success) setReport(res.data.data);
      }).finally(() => setLoading(false));
    } else {
      // Show all attempts when no specific ID
      attemptAPI.getAllAttempts().then(res => {
        if (res.data.success) setReport({ attempts: res.data.data });
      }).finally(() => setLoading(false));
    }
  }, [attemptId]);

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  // If showing all attempts
  if (report?.attempts) {
    return (
      <div className="dashboard-layout">
        <div className="sidebar">
          <Link to="/faculty/dashboard"><span className="icon">📊</span> Dashboard</Link>
          <Link to="/admin/proctoring/0" className="active"><span className="icon">🛡️</span> Monitoring Board</Link>
          <Link to="/faculty/questions"><span className="icon">❓</span> Question Bank</Link>
        </div>
        <div className="main-content">
          <div className="page-header"><h1>Faculty Monitoring Board</h1></div>
          <div className="table-container">
            <table>
              <thead><tr><th>Student</th><th>Exam</th><th>Proctoring</th><th>Score</th><th>%</th><th>Risk</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {report.attempts.map(a => (
                  <tr key={a.id}>
                    <td>{a.studentName}</td>
                    <td>{a.examTitle}</td>
                    <td>
                      <span className={`badge ${a.proctoringEnabled ? 'badge-success' : 'badge-info'}`}>
                        {a.proctoringEnabled ? 'ON' : 'OFF'}
                      </span>
                    </td>
                    <td>{a.totalScore}/{a.maxScore}</td>
                    <td>{a.percentage?.toFixed(1)}%</td>
                    <td><span className={`badge ${a.riskScore < 20 ? 'badge-success' : a.riskScore < 50 ? 'badge-warning' : 'badge-danger'}`}>{a.riskScore}</span></td>
                    <td>
                      <span className={`badge ${
                        a.proctoringStatus === 'SECURE' ? 'badge-success' : 
                        a.proctoringStatus === 'SUSPICIOUS' ? 'badge-warning' : 
                        a.proctoringStatus === 'HIGH_RISK' ? 'badge-danger' : 'badge-info'
                      }`}>
                        {a.proctoringStatus}
                      </span>
                    </td>
                    <td><Link to={`/admin/proctoring/${a.id}`} className="btn btn-sm btn-secondary">Details</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (!report?.attempt) return <div className="loading-page"><p>Report not found.</p></div>;

  const attempt = report.attempt;
  const logs = report.logs || [];
  const eventSummary = report.eventSummary || [];

  return (
    <div style={{ maxWidth: '1000px', margin: '2rem auto', padding: '0 1.5rem' }}>
      <Link to="/admin/proctoring/0" className="btn btn-secondary btn-sm" style={{ marginBottom: '1.5rem' }}>← Back to Monitoring Board</Link>

      <div className="card" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
        <h1>🛡️ Proctoring Report</h1>
        <p style={{ color: 'var(--gray-light)' }}>Attempt: {attempt.attemptId}</p>

        <div className="stats-grid" style={{ marginTop: '1.5rem' }}>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.15)' }}>👤</div>
            <div><div className="stat-value" style={{ fontSize: '1.2rem' }}>{attempt.studentName}</div><div className="stat-label">{attempt.studentUserId}</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)' }}>📊</div>
            <div><div className="stat-value">{attempt.totalScore}/{attempt.maxScore}</div><div className="stat-label">{attempt.percentage?.toFixed(1)}%</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(59,130,246,0.15)' }}>🛡️</div>
            <div><div className="stat-value">{attempt.integrityScore}/100</div><div className="stat-label">Integrity Score</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: attempt.riskScore < 20 ? 'rgba(16,185,129,0.15)' : attempt.riskScore < 50 ? 'rgba(245,158,11,0.15)' : 'rgba(239,68,68,0.15)' }}>⚠️</div>
            <div><div className="stat-value">{attempt.riskScore}</div><div className="stat-label">Risk Points</div></div>
          </div>
        </div>
      </div>

      {eventSummary.length > 0 && (
        <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Event Summary</h3>
          <div className="table-container">
            <table>
              <thead><tr><th>Event Type</th><th>Occurrences</th><th>Total Risk Points</th></tr></thead>
              <tbody>
                {eventSummary.map((ev, i) => (
                  <tr key={i}><td>{ev.eventType}</td><td>{ev.count}</td><td>{ev.totalRiskPoints}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {logs.length > 0 && (
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Detailed Event Log ({logs.length} events)</h3>
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {logs.map((log, i) => (
              <div key={i} style={{ padding: '10px', marginBottom: '4px', background: 'rgba(15,23,42,0.4)', borderRadius: '8px',
                borderLeft: `3px solid ${log.severity === 'HIGH' ? 'var(--danger)' : log.severity === 'MEDIUM' ? 'var(--warning)' : 'var(--gray)'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                  <span className={`badge ${log.severity === 'HIGH' ? 'badge-danger' : log.severity === 'MEDIUM' ? 'badge-warning' : 'badge-info'}`}>{log.eventType}</span>
                  <span style={{ color: 'var(--gray)' }}>{new Date(log.timestamp).toLocaleTimeString()}</span>
                </div>
                <div style={{ fontSize: '0.85rem', marginTop: '4px', color: 'var(--gray-light)' }}>{log.eventDescription}</div>
                
                {/* AI Explanation Section */}
                <div style={{ marginTop: '8px', padding: '8px', background: 'rgba(0,0,0,0.2)', borderRadius: '4px', fontSize: '0.75rem' }}>
                  <div style={{ marginBottom: '4px' }}><strong style={{ color: 'var(--info)' }}>WHY:</strong> {log.why}</div>
                  <div style={{ marginBottom: '4px' }}><strong style={{ color: 'var(--info)' }}>HOW:</strong> {log.how}</div>
                  <div><strong style={{ color: 'var(--info)' }}>RULE:</strong> {log.which}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
