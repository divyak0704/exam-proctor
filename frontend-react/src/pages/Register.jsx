import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Register() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', department: 'Computer Science & Engineering', yearSemester: '4th Year / 8th Semester' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const result = await register(form);
      setSuccess(`Registration successful! Your Student ID: ${result.studentId}. Redirecting to login...`);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Student Registration</h1>
        <p className="subtitle">Create your examination portal account</p>

        {error && <div className="alert alert-danger">⚠️ {error}</div>}
        {success && <div className="alert alert-success">✅ {success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" name="fullName" className="form-control" placeholder="Enter your full name"
              value={form.fullName} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" name="email" className="form-control" placeholder="email@example.com"
              value={form.email} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" name="password" className="form-control" placeholder="Create a strong password"
              value={form.password} onChange={handleChange} required minLength={6} />
          </div>
          <div className="form-group">
            <label>Department</label>
            <select name="department" className="form-control" value={form.department} onChange={handleChange}>
              <option>Computer Science & Engineering</option>
              <option>Information Technology</option>
              <option>Electronics & Communication</option>
              <option>Electrical Engineering</option>
              <option>Mechanical Engineering</option>
            </select>
          </div>
          <div className="form-group">
            <label>Year / Semester</label>
            <select name="yearSemester" className="form-control" value={form.yearSemester} onChange={handleChange}>
              <option>1st Year / 1st Semester</option>
              <option>1st Year / 2nd Semester</option>
              <option>2nd Year / 3rd Semester</option>
              <option>2nd Year / 4th Semester</option>
              <option>3rd Year / 5th Semester</option>
              <option>3rd Year / 6th Semester</option>
              <option>4th Year / 7th Semester</option>
              <option>4th Year / 8th Semester</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? 'Registering...' : '📝 Register'}
          </button>
        </form>

        <div className="auth-links">
          <p>Already have an account? <Link to="/login">Login here</Link></p>
        </div>
      </div>
    </div>
  );
}
