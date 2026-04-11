import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { attemptAPI, proctoringAPI } from '../services/api';

export default function ResultPage() {
  const { attemptId } = useParams();
  const [result, setResult] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadResult = async () => {
      try {
        const [resResult, resReport] = await Promise.all([
          attemptAPI.getResult(attemptId),
          proctoringAPI.getReport(attemptId)
        ]);
        if (resResult.data.success) setResult(resResult.data.data);
        if (resReport.data.success) setReport(resReport.data.data);
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    loadResult();
  }, [attemptId]);

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;
  if (!result) return <div className="loading-page"><p>Result not found.</p></div>;

  const attempt = result.attempt;
  const answers = result.answers?.answers || [];
  const logs = report?.logs || [];
  const eventSummary = report?.eventSummary || [];

  const getRiskBadge = (score) => {
    if (score < 20) return <span className="badge badge-success">Low Risk ({score} Points)</span>;
    if (score < 50) return <span className="badge badge-warning">Medium Risk ({score} Points)</span>;
    return <span className="badge badge-danger">High Risk ({score} Points)</span>;
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '2rem auto', padding: '0 1.5rem' }}>
      <Link to="/student/dashboard" className="btn btn-secondary btn-sm" style={{ marginBottom: '1.5rem' }}>← Back to Dashboard</Link>

      {/* Score Card */}
      {/* Score Card */}
      <div className="card" style={{ padding: '2.5rem', textAlign: 'center', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', alignItems: 'center', marginBottom: '1rem' }}>
          <span className="badge badge-primary">{attempt.examIdStr}</span>
          <span className="badge badge-success">{attempt.status}</span>
        </div>
        <h1 style={{ marginBottom: '0.5rem' }}>📊 Exam Result</h1>
        <p style={{ color: 'var(--gray-light)', marginBottom: '2rem', fontSize: '1.1rem', fontWeight: '500' }}>{attempt.examTitle}</p>

        <div style={{ fontSize: '4.5rem', fontWeight: '800', marginBottom: '0.5rem',
          background: `linear-gradient(135deg, ${attempt.percentage >= 50 ? 'var(--success), #059669' : 'var(--danger), #dc2626'})`,
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          {attempt.percentage?.toFixed(1)}%
        </div>
        <div style={{ fontSize: '1.4rem', color: 'var(--gray-light)', fontWeight: '600' }}>
          Score: {attempt.totalScore} / {attempt.maxScore}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '2.5rem', marginTop: '2.5rem', flexWrap: 'wrap' }}>
          <div className="res-stat-item">
            <div style={{ fontSize: '0.8rem', color: 'var(--gray)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>Integrity Score</div>
            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: attempt.integrityScore > 80 ? 'var(--success)' : attempt.integrityScore > 50 ? 'var(--warning)' : 'var(--danger)' }}>
              {attempt.integrityScore}/100
            </div>
          </div>
          <div className="res-stat-item">
            <div style={{ fontSize: '0.8rem', color: 'var(--gray)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>Proctoring Risk</div>
            <div>{getRiskBadge(attempt.riskScore)}</div>
          </div>
        </div>
      </div>

      {/* Proctoring Summary */}
      {eventSummary.length > 0 && (
        <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>🛡️ Proctoring Summary</h3>
          <div className="table-container">
            <table>
              <thead><tr><th>Event Type</th><th>Count</th><th>Risk Points</th></tr></thead>
              <tbody>
                {eventSummary.map((ev, i) => (
                  <tr key={i}>
                    <td><strong>{ev.eventType}</strong></td>
                    <td>{ev.count}</td>
                    <td><span className="badge badge-danger" style={{ background: 'rgba(239,68,68,0.1)' }}>{ev.totalRiskPoints} Points</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Answer Review */}
      {answers.length > 0 && (
        <div className="review-section">
          <h3 style={{ marginBottom: '1.5rem', fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            📋 Question-by-Question Review
          </h3>
          {answers.map((a, i) => (
            <div key={i} className={`result-q-card ${a.isCorrect ? 'correct' : a.selectedAnswer ? 'incorrect' : 'not-answered'}`}>
              <div className="res-q-header">
                <span className="res-q-num">Question {i + 1}</span>
                <span className="res-q-status" style={{ color: a.isCorrect ? 'var(--success)' : a.selectedAnswer ? 'var(--danger)' : 'var(--warning)' }}>
                  {a.isCorrect ? '✅ Correct' : a.selectedAnswer ? '❌ Incorrect' : '⚠️ Not Answered'}
                </span>
                <span className="res-q-marks">
                  {a.isCorrect ? <span className="badge badge-success">+{a.marksAwarded} Marks</span> : <span className="badge badge-danger" style={{ background: 'rgba(239,68,68,0.1)' }}>0 Marks</span>}
                </span>
              </div>
              
              <div className="res-q-text">{a.questionText}</div>
              
              <div className="res-answers-grid">
                <div className={`res-ans-box ${a.isCorrect ? 'border-success' : a.selectedAnswer ? 'border-danger' : ''}`}>
                  <label>Your Answer</label>
                  <div className="ans-val">{a.selectedAnswer || 'None'}</div>
                </div>
                
                {!a.isCorrect && (
                  <div className="res-ans-box border-success">
                    <label>Correct Answer</label>
                    <div className="ans-val">{a.correctAnswer}</div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
