import React from 'react';
import { useNavigate } from 'react-router-dom';
import './team.css';

const TEAM_NAME = 'Team 6';
const TEAM_MEMBERS_INFO = [
  { reg: 'RA2312704010055', name: 'Vedant Tiwari',   email: 'vt1646@srmist.edu.in' },
  { reg: 'RA2312704010056', name: 'Prakhar Malviya', email: 'pm5667@srmist.edu.in' },
  { reg: 'RA2312704010052', name: 'Salman',           email: 'as5043@srmist.edu.in' },
];

export default function TeamHome() {
  const navigate = useNavigate();

  return (
    <div className="team-page">
      {/* ── Header Banner ── */}
      <header className="team-header">
        <div className="team-header-inner">
          <div className="team-badge">👥 {TEAM_NAME}</div>
          <h1>Student Team Members<br />Management Application</h1>
          <p className="team-subtitle">
            MERN Stack Project — SRM Institute of Science and Technology
          </p>
        </div>
      </header>

      {/* ── Welcome Section ── */}
      <main className="team-main">
        <section className="welcome-card">
          <h2>Welcome to {TEAM_NAME}'s App</h2>
          <p>
            This application lets you manage student team members — add new members,
            view the full team list, and explore individual member profiles.
          </p>
          <div className="nav-buttons">
            <button className="btn-primary" onClick={() => navigate('/team/add')}>
              ➕ Add Member
            </button>
            <button className="btn-secondary" onClick={() => navigate('/team/members')}>
              📋 View Members
            </button>
          </div>
        </section>

        {/* ── Team Info ── */}
        <section className="team-info-section">
          <h2>Our Team</h2>
          <div className="team-cards-grid">
            {TEAM_MEMBERS_INFO.map((m) => (
              <div className="team-info-card" key={m.reg}>
                <div className="team-info-avatar">
                  {m.name.charAt(0).toUpperCase()}
                </div>
                <h3>{m.name}</h3>
                <p className="reg-num">{m.reg}</p>
                <a href={`mailto:${m.email}`} className="email-link">{m.email}</a>
              </div>
            ))}
          </div>
        </section>

        {/* ── Feature Cards ── */}
        <section className="features-section">
          <h2>Features</h2>
          <div className="features-grid">
            <div className="feature-card">
              <span className="feature-icon">📝</span>
              <h3>Add Members</h3>
              <p>Fill a form to add team members with name, role, email, and profile photo.</p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">📋</span>
              <h3>View All Members</h3>
              <p>Browse every team member in a clean card layout fetched live from MongoDB.</p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">🔍</span>
              <h3>Member Details</h3>
              <p>Click any member to view their full profile — contact, role, bio & photo.</p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">💾</span>
              <h3>MongoDB Storage</h3>
              <p>All data is persisted in MongoDB. Images saved to the uploads folder.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="team-footer">
        <p>Team 6 · SRM IST · Student Team Members Management App · 2024</p>
      </footer>
    </div>
  );
}
