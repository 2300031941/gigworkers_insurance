import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../services/api';
import toast from 'react-hot-toast';

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data } = await adminAPI.getUsers();
      setUsers(data);
    } catch (error) {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.platform.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (u.email && u.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalEarnings = users.reduce((sum, u) => sum + u.totalEarnings, 0);
  const totalClaims = users.reduce((sum, u) => sum + u.totalClaims, 0);

  return (
    <div>
      <div className="page-header">
        <h2>All Users</h2>
        <p>Manage registered gig workers</p>
      </div>

      <div className="cards-grid">
        <div className="card">
          <div className="card-header">
            <h3>Total Users</h3>
            <div className="card-icon blue"><i className="fa-solid fa-users"></i></div>
          </div>
          <div className="value">{users.length}</div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>Total Earnings</h3>
            <div className="card-icon green"><i className="fa-solid fa-wallet"></i></div>
          </div>
          <div className="value">INR {totalEarnings.toLocaleString()}</div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>Total Claims</h3>
            <div className="card-icon yellow"><i className="fa-solid fa-file-lines"></i></div>
          </div>
          <div className="value">{totalClaims}</div>
        </div>
      </div>

      <div className="section">
        <div className="section-header">
          <h3><i className="fa-solid fa-list" style={{ marginRight: 8, color: 'var(--primary)' }}></i>User List</h3>
          <div className="search-input" style={{ maxWidth: '320px', position: 'relative' }}>
            <i className="fa-solid fa-magnifying-glass" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)', fontSize: 13, zIndex: 1 }}></i>
            <input
              type="text"
              className="form-control"
              placeholder="Search by name, email, or platform..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: 38 }}
            />
          </div>
        </div>
        {filteredUsers.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Platform</th>
                  <th>Plan</th>
                  <th>Total Earnings</th>
                  <th>Premium Paid</th>
                  <th>Total Claims</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 600 }}>{u.name}</td>
                    <td>{u.email || '-'}</td>
                    <td><span className="badge approved">{u.platform}</span></td>
                    <td>{u.planName ? <span className="badge under-review">{u.planName}</span> : <span style={{ color: '#9ca3af', fontSize: '12px' }}>None</span>}</td>
                    <td style={{ fontWeight: 600 }}>INR {u.totalEarnings.toLocaleString()}</td>
                    <td>INR {(u.totalPremiumPaid || 0).toLocaleString()}</td>
                    <td>{u.totalClaims}</td>
                    <td>
                      <Link to={`/admin/users/${u.id}`} className="btn btn-secondary btn-sm">
                        <i className="fa-solid fa-eye"></i> View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card">
            <div className="empty-state">
              <div className="empty-icon"><i className="fa-solid fa-magnifying-glass"></i></div>
              <h4>No users found</h4>
              <p>{searchTerm ? 'Try a different search term' : 'No users have registered yet'}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminUsers;
