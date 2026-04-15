import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { examAPI, questionAPI } from '../services/api';

export default function CreateExam() {
  const [form, setForm] = useState({
    examId: '', title: '', subjectId: '13', durationMinutes: 60, totalMarks: 100, numQuestions: 10,
    negativeMarking: false, fullscreenRequired: true, proctoringEnabled: true, allowedAttempts: 1
  });
  const [step, setStep] = useState(1);
  const [createdExamId, setCreatedExamId] = useState(null);
  const [addedCount, setAddedCount] = useState(0);
  const [totalAddedMarks, setTotalAddedMarks] = useState(0);
  const [addedQuestions, setAddedQuestions] = useState([]);
  const [message, setMessage] = useState('');
  const [qForm, setQForm] = useState({
    questionText: '', optionA: '', optionB: '', optionC: '', optionD: '', correctAnswer: 'A', marks: 2
  });
  const [qLoading, setQLoading] = useState(false);

  useEffect(() => {
    // Subjects/topics not needed in simplified flow
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === 'checkbox' ? checked : value;
    setForm(prev => ({ ...prev, [name]: val }));
  };

  const handleQFormChange = (e) => {
    setQForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCreateExam = async (e) => {
    e.preventDefault();
    try {
      // Hardcode dates to make exam immediately active
      const pad = (n) => String(n).padStart(2, '0');
      const now = new Date();
      const startDt = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:00`;
      const endDt = "2099-01-01 00:00:00";

      const res = await examAPI.create({
        ...form,
        subjectId: parseInt(form.subjectId),
        topicId: form.topicId ? parseInt(form.topicId) : null,
        durationMinutes: parseInt(form.durationMinutes),
        totalMarks: parseInt(form.totalMarks),
        numQuestions: parseInt(form.numQuestions),
        allowedAttempts: parseInt(form.allowedAttempts),
        startDatetime: startDt,
        endDatetime: endDt
      });
      if (res.data.success) {
        setCreatedExamId(res.data.data.id);
        setStep(2);
      } else {
        alert('Failed to create exam: ' + res.data.error);
      }
    } catch (err) { 
      alert('Error: ' + (err.response?.data?.error || err.message)); 
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    const { questionText, optionA, optionB, optionC, optionD } = qForm;
    if (!questionText || !optionA || !optionB || !optionC || !optionD) {
      alert('Please fill in the question and all four options.');
      return;
    }
    setQLoading(true);
    try {
      const marksVal = parseInt(qForm.marks || 2);
      const qRes = await questionAPI.create({
        ...qForm,
        subjectId: parseInt(form.subjectId),
        topicId: null,
        marks: marksVal,
        difficulty: 'MEDIUM'
      });
      if (qRes.data.success) {
        await examAPI.assignQuestions({
          examId: createdExamId,
          questions: [{ questionId: qRes.data.data.id, marks: marksVal }]
        });
        setAddedCount(prev => prev + 1);
        setTotalAddedMarks(prev => prev + marksVal);
        setAddedQuestions(prev => [...prev, { text: questionText, answer: qForm.correctAnswer, marks: marksVal }]);
        setQForm({ questionText: '', optionA: '', optionB: '', optionC: '', optionD: '', correctAnswer: 'A', marks: marksVal });
      } else {
        alert('Failed to add question: ' + qRes.data.error);
      }
    } catch (err) {
      alert('Error adding question: ' + (err.response?.data?.error || err.message));
    } finally {
      setQLoading(false);
    }
  };

  const handlePublish = async () => {
    try {
      await examAPI.publish(createdExamId);
      setMessage('Exam published successfully!');
      setStep(3);
    } catch (err) { alert('Error: ' + (err.response?.data?.error || err.message)); }
  };

  return (
    <div className="dashboard-layout">
      <div className="sidebar">
        <Link to="/faculty/dashboard"><span className="icon">📊</span> Dashboard</Link>
        <Link to="/admin/proctoring/0"><span className="icon">🛡️</span> Monitoring Board</Link>
        <Link to="/faculty/questions"><span className="icon">❓</span> Question Bank</Link>
        <Link to="/faculty/create-exam" className="active"><span className="icon">📝</span> Create Exam</Link>
      </div>
      <div className="main-content">
        <div className="page-header"><h1>Create New Exam</h1></div>

        {/* Step indicator */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          {[{ n: 1, label: 'Exam Details' }, { n: 2, label: 'Add Questions' }, { n: 3, label: 'Published' }].map(({ n, label }) => (
            <div key={n} style={{
              flex: 1, padding: '14px 12px', borderRadius: '10px', textAlign: 'center',
              background: step >= n ? 'rgba(99,102,241,0.18)' : 'rgba(30,41,59,0.5)',
              border: `1px solid ${step >= n ? 'var(--primary)' : 'var(--glass-border)'}`,
              fontSize: '0.85rem', fontWeight: step === n ? 700 : 400,
              color: step >= n ? 'var(--primary)' : 'var(--gray-light)',
              transition: 'all 0.3s'
            }}>
              <span style={{ marginRight: '6px', opacity: 0.7 }}>{n}.</span>{label}
              {step > n && <span style={{ marginLeft: '6px' }}>✓</span>}
            </div>
          ))}
        </div>

        {/* ── STEP 1: Exam Details ── */}
        {step === 1 && (
          <div className="card" style={{ padding: '2rem' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', color: 'var(--gray-light)', fontWeight: 500 }}>Enter the basic details for your new exam.</h2>
            <form onSubmit={handleCreateExam}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>Exam ID <span style={{ color: 'var(--primary)', fontSize: '0.75rem' }}>(unique)</span></label>
                  <input name="examId" className="form-control" value={form.examId} onChange={handleChange} required placeholder="e.g. JAVA-101" />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>Exam Title</label>
                  <input name="title" className="form-control" value={form.title} onChange={handleChange} required placeholder="e.g. Java Basics Quiz" />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>Total Questions</label>
                  <input name="numQuestions" type="number" className="form-control" value={form.numQuestions} onChange={handleChange} min={1} required />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>Duration (mins)</label>
                  <input name="durationMinutes" type="number" className="form-control" value={form.durationMinutes} onChange={handleChange} min={1} required />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>Total Marks</label>
                  <input name="totalMarks" type="number" className="form-control" value={form.totalMarks} onChange={handleChange} min={1} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '1.25rem', alignItems: 'start', marginBottom: '1.5rem' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>Max Attempts</label>
                  <input name="allowedAttempts" type="number" className="form-control" value={form.allowedAttempts} onChange={handleChange} min={1} />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>Exam Settings</label>
                  <div style={{ display: 'flex', gap: '1.5rem', marginTop: '10px', flexWrap: 'wrap' }}>
                    <label style={{ display: 'flex', gap: '8px', cursor: 'pointer', fontSize: '0.9rem', userSelect: 'none' }}>
                      <input type="checkbox" name="proctoringEnabled" checked={form.proctoringEnabled} onChange={handleChange} />
                      AI Proctoring
                    </label>
                    <label style={{ display: 'flex', gap: '8px', cursor: 'pointer', fontSize: '0.9rem', userSelect: 'none' }}>
                      <input type="checkbox" name="fullscreenRequired" checked={form.fullscreenRequired} onChange={handleChange} />
                      Fullscreen Required
                    </label>
                    <label style={{ display: 'flex', gap: '8px', cursor: 'pointer', fontSize: '0.9rem', userSelect: 'none' }}>
                      <input type="checkbox" name="negativeMarking" checked={form.negativeMarking} onChange={handleChange} />
                      Negative Marking
                    </label>
                  </div>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>Create Exam &amp; Add Questions →</button>
            </form>
          </div>
        )}

        {/* ── STEP 2: Add Questions ── */}
        {step === 2 && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem', alignItems: 'start' }}>
            {/* Left: Question Form */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', color: 'white', padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, fontSize: '1rem' }}>📝 New Question</span>
                <span style={{ fontSize: '0.82rem', color: '#94a3b8', background: 'rgba(99,102,241,0.2)', padding: '4px 10px', borderRadius: '20px', border: '1px solid rgba(99,102,241,0.3)' }}>
                  {addedCount} added · {totalAddedMarks} pts
                </span>
              </div>
              <div style={{ padding: '1.5rem' }}>
                <div className="form-group">
                  <label>Question Text</label>
                  <textarea name="questionText" className="form-control" value={qForm.questionText} onChange={handleQFormChange}
                    rows={3} placeholder="Type your question here..." style={{ resize: 'vertical' }} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  {['A', 'B', 'C', 'D'].map(opt => (
                    <div key={opt} className="form-group" style={{ margin: 0 }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                          width: '22px', height: '22px', borderRadius: '50%', fontSize: '0.75rem', fontWeight: 700,
                          background: qForm.correctAnswer === opt ? 'var(--success)' : 'rgba(99,102,241,0.2)',
                          color: qForm.correctAnswer === opt ? 'white' : 'var(--primary)',
                          border: `1px solid ${qForm.correctAnswer === opt ? 'var(--success)' : 'rgba(99,102,241,0.4)'}`,
                          flexShrink: 0
                        }}>{opt}</span>
                        Option {opt}
                      </label>
                      <input name={`option${opt}`} className="form-control" value={qForm[`option${opt}`]} onChange={handleQFormChange} placeholder={`Enter option ${opt}`} />
                    </div>
                  ))}
                </div>

                <div className="form-group" style={{ marginTop: '1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <div style={{ flex: 1 }}>
                    <label>Correct Answer</label>
                    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '6px' }}>
                      {['A', 'B', 'C', 'D'].map(opt => (
                        <button key={opt} type="button"
                          onClick={() => setQForm(prev => ({ ...prev, correctAnswer: opt }))}
                          style={{
                            padding: '8px 18px', borderRadius: '8px', border: '2px solid',
                            fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s',
                            borderColor: qForm.correctAnswer === opt ? 'var(--success)' : 'var(--glass-border)',
                            background: qForm.correctAnswer === opt ? 'rgba(16,185,129,0.15)' : 'transparent',
                            color: qForm.correctAnswer === opt ? 'var(--success)' : 'var(--gray-light)'
                          }}
                        >{opt}</button>
                      ))}
                    </div>
                  </div>
                  <div style={{ width: '120px' }}>
                    <label>Marks</label>
                    <input name="marks" type="number" className="form-control" value={qForm.marks} onChange={handleQFormChange} min={1} required />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <button className="btn btn-primary" onClick={handleAddQuestion} disabled={qLoading} style={{ flex: 1 }}>
                    {qLoading ? '⏳ Saving...' : '➕ Add Question'}
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Summary + Publish */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="card" style={{ padding: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem', fontSize: '0.95rem' }}>📋 Exam Summary</h3>
                <div style={{ fontSize: '0.85rem', color: 'var(--gray-light)', lineHeight: '2' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Exam ID</span><strong style={{ color: 'var(--text)' }}>{form.examId}</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Title</span><strong style={{ color: 'var(--text)', maxWidth: '150px', textAlign: 'right' }}>{form.title}</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Questions</span><strong style={{ color: 'var(--primary)' }}>{addedCount} / {form.numQuestions}</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Total Marks</span><strong style={{ color: 'var(--primary)' }}>{totalAddedMarks} / {form.totalMarks}</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Duration</span><strong>{form.durationMinutes} mins</strong></div>
                </div>
                <button className="btn btn-success" onClick={handlePublish} disabled={addedCount === 0}
                  style={{ width: '100%', marginTop: '1.25rem', opacity: addedCount === 0 ? 0.5 : 1 }}>
                  🚀 Publish Exam
                </button>
                {addedCount === 0 && <p style={{ fontSize: '0.78rem', color: 'var(--gray-light)', textAlign: 'center', marginTop: '8px' }}>Add at least 1 question to publish</p>}
              </div>

              {/* Added Questions list */}
              {addedQuestions.length > 0 && (
                <div className="card" style={{ padding: '1rem' }}>
                  <h3 style={{ marginBottom: '0.75rem', fontSize: '0.85rem', color: 'var(--gray-light)' }}>Added Questions</h3>
                  {addedQuestions.map((q, i) => (
                    <div key={i} style={{
                      padding: '8px 10px', borderRadius: '6px', background: 'rgba(99,102,241,0.07)',
                      border: '1px solid rgba(99,102,241,0.15)', marginBottom: '6px', fontSize: '0.82rem'
                    }}>
                      <span style={{ color: 'var(--gray-light)', marginRight: '6px' }}>Q{i + 1}.</span>
                      <span style={{ color: 'var(--text)' }}>{q.text.length > 50 ? q.text.substring(0, 50) + '…' : q.text}</span>
                      <div style={{ float: 'right' }}>
                        <span style={{ color: 'var(--success)', fontWeight: 700, marginRight: '10px' }}>✓ {q.answer}</span>
                        <span style={{ color: 'var(--gray-light)', fontSize: '0.75rem', borderLeft: '1px solid var(--glass-border)', paddingLeft: '8px' }}>{q.marks} pts</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── STEP 3: Published ── */}
        {step === 3 && (
          <div className="card" style={{ padding: '3.5rem', textAlign: 'center' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎉</div>
            <h2 style={{ marginBottom: '0.5rem' }}>{message}</h2>
            <p style={{ color: 'var(--gray-light)', marginTop: '0.5rem', fontSize: '0.95rem' }}>
              <strong>{addedCount} questions</strong> · Exam ID: <code style={{ color: 'var(--primary)' }}>{form.examId}</code>
            </p>
            <p style={{ color: 'var(--gray-light)', fontSize: '0.9rem', marginTop: '0.25rem' }}>Students can now see and take this exam.</p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '2rem' }}>
              <Link to="/faculty/dashboard" className="btn btn-primary">Back to Dashboard</Link>
              <Link to="/faculty/create-exam" className="btn btn-secondary" onClick={() => window.location.reload()}>Create Another Exam</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
