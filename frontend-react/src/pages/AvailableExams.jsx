import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { examAPI } from '../services/api';

export default function AvailableExams() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    examAPI.getAll().then(res => {
      if (res.data.success) setExams(res.data.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div className="dashboard-layout">
      <div className="sidebar">
        <Link to="/student/dashboard"><span className="icon">📊</span> Dashboard</Link>
        <Link to="/student/exams" className="active"><span className="icon">📝</span> Available Exams</Link>
      </div>
      <div className="main-content">
        <div className="page-header">
          <div>
            <h1>Available Exams</h1>
            <p>Select an exam to begin your assessment</p>
          </div>
        </div>

        {exams.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--gray-light)' }}>No exams available at the moment.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.5rem' }}>
            {exams.map(exam => (
              <div key={exam.id} className="card" style={{ padding: '1.8rem', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
                  <span className="res-q-num" style={{ fontSize: '0.75rem' }}>{exam.examId}</span>
                  <span className={`badge ${exam.status === 'PUBLISHED' ? 'badge-success' : 'badge-info'}`} style={{ fontSize: '0.7rem' }}>
                    {exam.status}
                  </span>
                </div>
                
                <h3 style={{ fontSize: '1.3rem', fontWeight: '800', marginBottom: '0.5rem', color: 'var(--white)', lineHeight: '1.3' }}>
                  {exam.title}
                </h3>
                
                <div style={{ fontSize: '0.9rem', color: 'var(--primary)', fontWeight: '600', marginBottom: '1.5rem' }}>
                  {exam.subjectName} {exam.topicName ? `• ${exam.topicName}` : ''}
                </div>
                
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: '1fr 1fr', 
                  gap: '1rem', 
                  marginBottom: '1.8rem', 
                  padding: '1rem', 
                  background: 'var(--dark-3)', 
                  borderRadius: '10px',
                  border: '1px solid var(--glass-border)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                    <span style={{ filter: 'grayscale(1)' }}>⏱️</span> <strong>{exam.durationMinutes}m</strong>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                    <span style={{ filter: 'grayscale(1)' }}>📊</span> <strong>{exam.totalMarks} Points</strong>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                    <span style={{ filter: 'grayscale(1)' }}>❓</span> <strong>{exam.numQuestions} Qs</strong>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                    <span style={{ filter: 'grayscale(1)' }}>{exam.proctoringEnabled ? '🛡️' : '📋'}</span> 
                    <strong>{exam.proctoringEnabled ? 'Proctored' : 'Standard'}</strong>
                  </div>
                </div>

                <div style={{ marginTop: 'auto' }}>
                  <Link to={`/student/exam/${exam.id}/instructions`} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.8rem', fontWeight: '700' }}>
                    Start Assessment →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
