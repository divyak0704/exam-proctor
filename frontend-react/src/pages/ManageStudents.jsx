import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../services/api';

export default function ManageStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getStudents().then(res => {
      if (res.data.success) setStudents(res.data.data);
    }).finally(() => setLoading(false));
  }, []);



  const toggleStatus = async (id, active) => {
    try {
      await adminAPI.toggleUser(id, !active);
      setStudents(prev => prev.map(s => s.id === id ? { ...s, active: !active } : s));
    } catch (err) { console.error(err); }
  };

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div className="dashboard-layout">
      <div className="sidebar">
        <Link to="/admin/dashboard"><span className="icon">📊</span> Dashboard</Link>
        <Link to="/admin/students" className="active"><span className="icon">👥</span> Manage Students</Link>
        <Link to="/faculty/questions"><span className="icon">❓</span> Question Bank</Link>
        <Link to="/faculty/create-exam"><span className="icon">📝</span> Create Exam</Link>
      </div>
      <div className="main-content">
        <div className="page-header"><h1>Manage Students ({students.length})</h1></div>

        <div className="table-container">
          <table>
            <thead><tr><th>User ID</th><th>Name</th><th>Email</th><th>Status</th><th>Joined</th><th>Action</th></tr></thead>
            <tbody>
              {students.map(s => (
                <tr key={s.id}>
                  <td><span className="badge badge-primary">{s.userId}</span></td>
                  <td>{s.fullName}</td>
                  <td>{s.email}</td>
                  <td><span className={`badge ${s.active ? 'badge-success' : 'badge-danger'}`}>{s.active ? 'Active' : 'Inactive'}</span></td>
                  <td>{new Date(s.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button className={`btn btn-sm ${s.active ? 'btn-danger' : 'btn-success'}`}
                      onClick={() => toggleStatus(s.id, s.active)} style={{ marginRight: '5px' }}>
                      {s.active ? 'Deactivate' : 'Activate'}
                    </button>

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
