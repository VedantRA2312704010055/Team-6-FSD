import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './team.css';

const API_BASE = 'http://localhost:5000/api';

export default function MemberDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMember = async () => {
      try {
        const res = await axios.get(`${API_BASE}/members/${id}`);
        setMember(res.data.data);
      } catch (err) {
        setError(
          err.response?.status === 404
            ? 'Member not found.'
            : 'Failed to load member details. Make sure the backend is running.'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchMember();
  }, [id]);

  const getImageSrc = (filename) =>
    filename ? `http://localhost:5000/uploads/${filename}` : null;

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'long', year: 'numeric',
    });

  return (
    <div className="team-page">
      <header className="team-header compact">
        <div className="team-header-inner">
          <button className="back-btn" onClick={() => navigate('/team/members')}>
            ← Back to Members
          </button>
          <h1>Member Details</h1>
          <p className="team-subtitle">Team 6 — Full Member Profile</p>
        </div>
      </header>

      <main className="team-main">
        {loading && (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading member details...</p>
          </div>
        )}

        {error && (
          <div className="alert error">
            {error}
            <br />
            <button className="btn-secondary" style={{ marginTop: '1rem' }} onClick={() => navigate('/team/members')}>
              ← Go Back
            </button>
          </div>
        )}

        {!loading && member && (
          <div className="detail-card">
            {/* Profile Photo */}
            <div className="detail-photo">
              {getImageSrc(member.image) ? (
                <img src={getImageSrc(member.image)} alt={member.name} />
              ) : (
                <div className="detail-avatar">
                  {member.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            {/* Details */}
            <div className="detail-info">
              <h2>{member.name}</h2>
              <span className="role-badge large">{member.role}</span>

              <div className="detail-grid">
                <div className="detail-item">
                  <span className="detail-label">✉ Email</span>
                  <a href={`mailto:${member.email}`} className="email-link">
                    {member.email}
                  </a>
                </div>

                {member.phone && (
                  <div className="detail-item">
                    <span className="detail-label">📞 Phone</span>
                    <span>{member.phone}</span>
                  </div>
                )}

                {member.registrationNumber && (
                  <div className="detail-item">
                    <span className="detail-label">🎓 Registration No.</span>
                    <span>{member.registrationNumber}</span>
                  </div>
                )}

                <div className="detail-item">
                  <span className="detail-label">📅 Joined</span>
                  <span>{formatDate(member.createdAt)}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">🔑 Member ID</span>
                  <span className="mono">{member._id}</span>
                </div>
              </div>

              {member.bio && (
                <div className="detail-bio">
                  <span className="detail-label">📖 Bio</span>
                  <p>{member.bio}</p>
                </div>
              )}

              <div className="detail-actions">
                <button className="btn-secondary" onClick={() => navigate('/team/members')}>
                  ← All Members
                </button>
                <button className="btn-primary" onClick={() => navigate('/team/add')}>
                  ➕ Add Another
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
