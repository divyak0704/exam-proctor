import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { questionAPI, examAPI } from '../services/api';

export default function ManageQuestions() {
  const [questions, setQuestions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    subjectId: '', topicId: '', questionText: '', optionA: '', optionB: '', optionC: '', optionD: '',
    correctAnswer: 'A', marks: 2, difficulty: 'MEDIUM'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [qRes, sRes] = await Promise.all([questionAPI.getAll(), examAPI.getSubjects()]);
        if (qRes.data.success) setQuestions(qRes.data.data);
        if (sRes.data.success) setSubjects(sRes.data.data);
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    loadData();
  }, []);

  const loadTopics = async (subjectId) => {
    if (!subjectId) return;
    try {
      const res = await examAPI.getTopics(subjectId);
      if (res.data.success) setTopics(res.data.data);
    } catch (err) { console.error(err); }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (name === 'subjectId') loadTopics(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await questionAPI.create({ ...form, subjectId: parseInt(form.subjectId), topicId: parseInt(form.topicId) });
      if (res.data.success) {
        const qRes = await questionAPI.getAll();
        if (qRes.data.success) setQuestions(qRes.data.data);
        setShowForm(false);
        setForm({ subjectId: '', topicId: '', questionText: '', optionA: '', optionB: '', optionC: '', optionD: '',
          correctAnswer: 'A', marks: 2, difficulty: 'MEDIUM' });
      }
    } catch (err) { alert('Error: ' + (err.response?.data?.error || err.message)); }
  };

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div className="dashboard-layout">
      <div className="sidebar">
        <Link to="/faculty/dashboard"><span className="icon">📊</span> Dashboard</Link>
        <Link to="/admin/proctoring/0"><span className="icon">🛡️</span> Monitoring Board</Link>
        <Link to="/faculty/questions" className="active"><span className="icon">❓</span> Question Bank</Link>
        <Link to="/faculty/create-exam"><span className="icon">📝</span> Create Exam</Link>
      </div>
      <div className="main-content">
        <div className="page-header">
          <h1>Question Bank ({questions.length})</h1>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? '✕ Cancel' : '+ Add Question'}
          </button>
        </div>

        {showForm && (
          <div className="card" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Add New Question</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Subject</label>
                  <select name="subjectId" className="form-control" value={form.subjectId} onChange={handleChange} required>
                    <option value="">Select Subject</option>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.subjectName}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Topic</label>
                  <select name="topicId" className="form-control" value={form.topicId} onChange={handleChange} required>
                    <option value="">Select Topic</option>
                    {topics.map(t => <option key={t.id} value={t.id}>{t.topicName}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Difficulty</label>
                  <select name="difficulty" className="form-control" value={form.difficulty} onChange={handleChange}>
                    <option value="EASY">Easy</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HARD">Hard</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Question Text</label>
                <textarea name="questionText" className="form-control" rows={3} value={form.questionText} onChange={handleChange} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group"><label>Option A</label><input name="optionA" className="form-control" value={form.optionA} onChange={handleChange} required /></div>
                <div className="form-group"><label>Option B</label><input name="optionB" className="form-control" value={form.optionB} onChange={handleChange} required /></div>
                <div className="form-group"><label>Option C</label><input name="optionC" className="form-control" value={form.optionC} onChange={handleChange} required /></div>
                <div className="form-group"><label>Option D</label><input name="optionD" className="form-control" value={form.optionD} onChange={handleChange} required /></div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Correct Answer</label>
                  <select name="correctAnswer" className="form-control" value={form.correctAnswer} onChange={handleChange}>
                    <option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Marks</label>
                  <input name="marks" type="number" className="form-control" value={form.marks} onChange={handleChange} min={1} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary">Save Question</button>
            </form>
          </div>
        )}

        <div className="table-container">
          <table>
            <thead><tr><th>ID</th><th>Subject</th><th>Topic</th><th>Question</th><th>Correct</th><th>Difficulty</th></tr></thead>
            <tbody>
              {questions.map(q => (
                <tr key={q.id}>
                  <td><span className="badge badge-primary">{q.questionId}</span></td>
                  <td>{q.subjectName}</td>
                  <td>{q.topicName}</td>
                  <td style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{q.questionText}</td>
                  <td><strong>{q.correctAnswer}</strong></td>
                  <td><span className={`badge ${q.difficulty === 'EASY' ? 'badge-success' : q.difficulty === 'MEDIUM' ? 'badge-warning' : 'badge-danger'}`}>{q.difficulty}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
