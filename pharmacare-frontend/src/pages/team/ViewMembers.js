import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './team.css';

const API_BASE = 'http://localhost:5000/api';

export default function ViewMembers() {
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const res = await axios.get(`${API_BASE}/members`);
        setMembers(res.data.data || []);
      } catch (err) {
        setError('Failed to fetch members. Make sure the backend is running on port 5000.');
      } finally {
        setLoading(false);
      }
    };
    fetchMembers();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this member?')) return;
    try {
      await axios.delete(`${API_BASE}/members/${id}`);
      setMembers((prev) => prev.filter((m) => m._id !== id));
    } catch {
      alert('Failed to delete member.');
    }
  };

  const getImageSrc = (filename) =>
    filename ? `http://localhost:5000/uploads/${filename}` : null;

  return (
    <div className="team-page">
      <header className="team-header compact">
        <div className="team-header-inner">
          <button className="back-btn" onClick={() => navigate('/team')}>← Back</button>
          <h1>Team Members</h1>
          <p className="team-subtitle">Team 6 — All Registered Members</p>
        </div>
      </header>

      <main className="team-main">
        <div className="page-actions">
          <span className="member-count">
            {!loading && `${members.length} Member${members.length !== 1 ? 's' : ''} Found`}
          </span>
          <button className="btn-primary" onClick={() => navigate('/team/add')}>
            ➕ Add Member
          </button>
        </div>

        {loading && (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading members...</p>
          </div>
        )}

        {error && <div className="alert error">{error}</div>}

        {!loading && !error && members.length === 0 && (
          <div className="empty-state">
            <span className="empty-icon">👥</span>
            <h3>No Members Yet</h3>
            <p>Start by adding your first team member.</p>
            <button className="btn-primary" onClick={() => navigate('/team/add')}>
              ➕ Add Member
            </button>
          </div>
        )}

        {!loading && members.length > 0 && (
          <div className="members-grid">
            {members.map((member) => (
              <div className="member-card" key={member._id}>
                <div className="member-card-img">
                  {getImageSrc(member.image) ? (
                    <img src={getImageSrc(member.image)} alt={member.name} />
                  ) : (
                    <div className="member-card-avatar">
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="member-card-body">
                  <h3>{member.name}</h3>
                  <span className="role-badge">{member.role}</span>
                  <p className="member-email">✉ {member.email}</p>
                  {member.registrationNumber && (
                    <p className="member-reg">🎓 {member.registrationNumber}</p>
                  )}
                </div>
                <div className="member-card-actions">
                  <button
                    className="btn-view"
                    onClick={() => navigate(`/team/members/${member._id}`)}
                  >
                    View Details
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDelete(member._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
