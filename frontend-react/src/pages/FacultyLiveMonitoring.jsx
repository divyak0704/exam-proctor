import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { attemptAPI, proctoringAPI } from '../services/api';

const REFRESH_INTERVAL = 8000;

export default function FacultyLiveMonitoring() {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [selectedAttempt, setSelectedAttempt] = useState(null);
  const [reportData, setReportData] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const intervalRef = useRef(null);

  const loadAttempts = useCallback(async () => {
    try {
      const res = await attemptAPI.getAllAttempts();
      if (res.data.success) {
        setAttempts(res.data.data || []);
        setLastRefresh(new Date());
      }
    } catch (e) {
      console.error('Live monitoring load error:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAttempts();
  }, []);

  useEffect(() => {
    if (autoRefresh) {
      intervalRef.current = setInterval(loadAttempts, REFRESH_INTERVAL);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [autoRefresh, loadAttempts]);

  const viewDetails = async (attempt) => {
    setSelectedAttempt(attempt);
    setReportLoading(true);
    setReportData(null);
    try {
      const res = await proctoringAPI.getReport(attempt.id);
      if (res.data.success) {
        setReportData(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setReportLoading(false);
    }
  };

  const getRiskMarkup = (score) => {
    if (score >= 50) return <span className="badge" style={{ background: 'var(--danger)', color: '#fff' }}>High ({score})</span>;
    if (score >= 20) return <span className="badge" style={{ background: 'var(--warning)', color: '#fff' }}>Med ({score})</span>;
    return <span className="badge" style={{ background: 'var(--success)', color: '#fff' }}>Safe ({score})</span>;
  };

  if (loading) return <div className="loading-page"><div className="spinner" /><p>Loading dashboard...</p></div>;

  return (
    <div className="dashboard-layout" style={{ background: 'var(--dark)' }}>
      {/* Sidebar */}
      <div className="sidebar" style={{ background: 'var(--dark-2)', borderRight: '1px solid var(--glass-border)', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ padding: '0 1rem 1.5rem', fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--primary)' }}>
          ExamProctor
        </div>
        <Link to="/faculty/dashboard"><span className="icon">📊</span> Dashboard</Link>
        <Link to="/faculty/live-monitoring" className="active" style={{ background: 'var(--primary-light)', color: 'var(--primary-dark)', fontWeight: '600' }}><span className="icon">📡</span> Live Monitoring</Link>
        <Link to="/admin/proctoring/0"><span className="icon">🛡️</span> Proctoring Reports</Link>
        <Link to="/faculty/questions"><span className="icon">❓</span> Question Bank</Link>
        <Link to="/faculty/create-exam"><span className="icon">📝</span> Create Exam</Link>
      </div>

      {/* Main Content */}
      <div className="main-content" style={{ padding: '2rem' }}>
        <div className="page-header" style={{ background: 'var(--dark-2)', padding: '1.5rem', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-sm)', marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.4rem', color: 'var(--white)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--success)' }}></div>
              Exact Live Monitoring
            </h1>
            <p style={{ margin: '4px 0 0', color: 'var(--gray)', fontSize: '0.9rem' }}>Real-time exact student connection status and risk assessments.</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>Last update: {lastRefresh.toLocaleTimeString()}</span>
            <button className={`btn btn-sm ${autoRefresh ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setAutoRefresh(!autoRefresh)}>
              {autoRefresh ? 'Pause Refresh' : 'Auto Refresh'}
            </button>
            <button className="btn btn-sm btn-secondary" onClick={loadAttempts}>↻ Sync Now</button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: selectedAttempt ? '1fr 340px' : '1fr', gap: '1.5rem', alignItems: 'start' }}>
          {/* Data Table */}
          <div className="card" style={{ padding: 0, overflow: 'hidden', border: '1px solid var(--glass-border)', boxShadow: 'var(--shadow)' }}>
            <table className="table" style={{ margin: 0, border: 'none' }}>
              <thead style={{ background: 'var(--dark-3)' }}>
                <tr>
                  <th style={{ color: 'var(--light)', fontWeight: 600 }}>Active Student</th>
                  <th style={{ color: 'var(--light)', fontWeight: 600 }}>Exam</th>
                  <th style={{ color: 'var(--light)', fontWeight: 600 }}>Connection</th>
                  <th style={{ color: 'var(--light)', fontWeight: 600 }}>Risk Level</th>
                  <th style={{ color: 'var(--light)', fontWeight: 600 }}>Latest Activity</th>
                  <th style={{ color: 'var(--light)', fontWeight: 600 }}>Completion %</th>
                  <th style={{ color: 'var(--light)', fontWeight: 600 }}>Action</th>
                </tr>
              </thead>
              <tbody style={{ background: 'var(--dark-2)' }}>
                {attempts.length === 0 ? (
                  <tr><td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray)' }}>No active exam sessions monitored.</td></tr>
                ) : attempts.map(a => (
                  <tr key={a.id} style={{ borderBottom: '1px solid var(--glass-border)', background: selectedAttempt?.id === a.id ? 'var(--primary-light)' : 'transparent' }}>
                    <td style={{ verticalAlign: 'middle' }}>
                      <div style={{ fontWeight: 600, color: 'var(--white)' }}>{a.studentName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--gray)' }}>{a.studentUserId}</div>
                    </td>
                    <td style={{ verticalAlign: 'middle', color: 'var(--light)', fontSize: '0.9rem' }}>{a.examTitle}</td>
                    <td style={{ verticalAlign: 'middle' }}>
                      <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: a.status === 'IN_PROGRESS' ? 'var(--success)' : 'var(--gray)' }}></span>
                      <span style={{ marginLeft: 6, fontSize: '0.85rem', color: 'var(--light)' }}>{a.status === 'IN_PROGRESS' ? 'Connected' : 'Disconnected'}</span>
                    </td>
                    <td style={{ verticalAlign: 'middle' }}>{getRiskMarkup(a.riskScore || 0)}</td>
                    <td style={{ verticalAlign: 'middle', maxWidth: '200px' }}>
                      <div style={{ fontSize: '0.8rem', color: a.latestActivity?.includes('Started') ? 'var(--gray)' : 'var(--danger)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {a.latestActivity || 'No recent activity'}
                      </div>
                    </td>
                    <td style={{ verticalAlign: 'middle' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ flex: 1, height: '6px', background: 'var(--dark-3)', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{ height: '100%', background: 'var(--primary)', width: `${a.percentage || 0}%` }}></div>
                        </div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--light)', width: '35px' }}>{a.percentage?.toFixed(0)}%</span>
                      </div>
                    </td>
                    <td style={{ verticalAlign: 'middle' }}>
                      <button className="btn btn-sm btn-secondary" onClick={() => viewDetails(a)} style={{ fontSize: '0.8rem', padding: '4px 10px' }}>Examine</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Details Sidebar Panel */}
          {selectedAttempt && (
            <div className="card" style={{ padding: '1.5rem', background: 'var(--dark-2)', boxShadow: 'var(--shadow)', border: '1px solid var(--glass-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--white)' }}>Session Details</h3>
                <button style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: 'var(--gray)' }} onClick={() => setSelectedAttempt(null)}>✕</button>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ fontWeight: 600, color: 'var(--white)', fontSize: '1.05rem' }}>{selectedAttempt.studentName}</div>
                <div style={{ color: 'var(--gray)', fontSize: '0.85rem', marginBottom: '10px' }}>{selectedAttempt.examTitle}</div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '15px' }}>
                  <div style={{ background: 'var(--dark)', padding: '10px', borderRadius: 'var(--radius)', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--gray)' }}>Risk Points</div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: selectedAttempt.riskScore >= 50 ? 'var(--danger)' : selectedAttempt.riskScore >= 20 ? 'var(--warning)' : 'var(--success)' }}>
                      {selectedAttempt.riskScore}
                    </div>
                  </div>
                  <div style={{ background: 'var(--dark)', padding: '10px', borderRadius: 'var(--radius)', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--gray)' }}>Score</div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                      {selectedAttempt.totalScore}/{selectedAttempt.maxScore}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ fontWeight: 600, color: 'var(--white)', fontSize: '0.9rem', marginBottom: '10px' }}>Violation Log</div>
              
              {reportLoading ? (
                <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--gray)' }}>Retrieving logs...</div>
              ) : (
                <div style={{ maxHeight: '350px', overflowY: 'auto', paddingRight: '5px' }}>
                  {(!reportData?.logs || reportData.logs.length === 0) ? (
                    <div style={{ color: 'var(--gray)', fontSize: '0.85rem', padding: '10px', background: 'var(--dark)', borderRadius: 'var(--radius)', textAlign: 'center' }}>
                      No violations recorded
                    </div>
                  ) : (
                    reportData.logs.map((log, idx) => (
                      <div key={idx} style={{ padding: '10px', borderLeft: `3px solid ${log.severity === 'HIGH' ? 'var(--danger)' : log.severity === 'MEDIUM' ? 'var(--warning)' : 'var(--success)'}`, background: 'var(--dark)', marginBottom: '8px', borderRadius: '0 var(--radius) var(--radius) 0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <span style={{ fontWeight: 600, fontSize: '0.8rem', color: 'var(--white)' }}>{log.eventType}</span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--gray)' }}>{new Date(log.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--light)', marginBottom: '4px' }}>{log.eventDescription}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--danger)', fontWeight: 600 }}>+{log.riskPoints} Risk</div>
                      </div>
                    )).reverse()
                  )}
                </div>
              )}

              <Link to={`/admin/proctoring/${selectedAttempt.id}`} className="btn btn-secondary" style={{ display: 'block', textAlign: 'center', marginTop: '1.5rem' }}>
                Full Diagnostics
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
