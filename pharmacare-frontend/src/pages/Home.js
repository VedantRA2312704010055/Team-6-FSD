import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const features = [
  { icon: '⏰', title: 'Timely Reminders', desc: 'Get notified when it\'s time to take your medicine. Never miss a dose with our reliable reminder system.', color: '#dbeafe', iconColor: '#2563eb' },
  { icon: '🔔', title: 'Expiry Alerts', desc: 'Receive alerts before your medicines expire. Stay safe and avoid using expired medications.', color: '#fef3c7', iconColor: '#d97706' },
  { icon: '📋', title: 'Prescription Storage', desc: 'Store your prescriptions digitally and access them anytime, anywhere. No more lost papers.', color: '#dcfce7', iconColor: '#16a34a' },
  { icon: '💊', title: 'Medicine Tracking', desc: 'Keep track of all your medicines in one organized place. View dosage, timing, and more.', color: '#dbeafe', iconColor: '#2563eb' },
  { icon: '🔒', title: 'Secure & Private', desc: 'Your health data is encrypted and secure. We prioritize your privacy and data protection.', color: '#f0f9ff', iconColor: '#0369a1' },
  { icon: '❤️', title: 'Easy to Use', desc: 'Designed for everyone, especially elderly users. Simple, clear, and accessible interface.', color: '#ffe4e6', iconColor: '#e11d48' },
];

const TEAM_MEMBERS = [
  { reg: 'RA2312704010055', name: 'Vedant Tiwari',   email: 'vt1646@srmist.edu.in', initials: 'VT' },
  { reg: 'RA2312704010056', name: 'Prakhar Malviya', email: 'pm5667@srmist.edu.in', initials: 'PM' },
  { reg: 'RA2312704010052', name: 'Salman',           email: 'as5043@srmist.edu.in', initials: 'SA' },
];

export default function Home() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'white' }}>
      <Navbar />

      {/* HERO */}
      <section style={{
        background: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 60%, #3b82f6 100%)',
        padding: '3.5rem 4rem',
        display: 'flex',
        alignItems: 'center',
        gap: '3rem',
        position: 'relative',
        overflow: 'hidden',
        minHeight: 280,
      }}>
        <div style={{ flex: 1, zIndex: 2 }}>
          <h1 style={{ fontSize: '2.4rem', color: 'white', lineHeight: 1.25, marginBottom: '1rem', fontFamily: 'Poppins, sans-serif', fontWeight: 700 }}>
            Never Miss a Dose.<br />Never Use Expired<br />Medicine.
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.95rem', marginBottom: '1.5rem', maxWidth: 380 }}>
            PharmaCare helps you manage medicines, reminders, and prescriptions safely and easily. Take control of your health with confidence.
          </p>
          <div style={{ display: 'flex', gap: '0.8rem' }}>
            <Link to="/register" className="btn" style={{ background: 'white', color: '#2563eb', fontWeight: 700, padding: '0.65rem 1.5rem' }}>Get Started</Link>
            <Link to="/login" className="btn" style={{ background: 'transparent', color: 'white', border: '1.5px solid rgba(255,255,255,0.5)', padding: '0.65rem 1.5rem' }}>Login</Link>
          </div>
        </div>

        {/* Demo card */}
        <div style={{ flex: 0.9, zIndex: 2 }}>
          <div style={{ background: 'white', borderRadius: 16, padding: '1.2rem', boxShadow: '0 20px 50px rgba(0,0,0,0.2)', maxWidth: 320 }}>
            {[
              { icon: '💊', bg: '#dbeafe', title: 'Medicine Reminder', sub: 'Aspirin · 9:00 AM' },
              { icon: '⚠️', bg: '#fef3c7', title: 'Expiry Alert', sub: 'Expires in 5 days' },
              { icon: '📋', bg: '#dcfce7', title: 'Prescription Saved', sub: 'Dr. Smith · Feb 2026' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', padding: '0.65rem 0.5rem', borderBottom: i < 2 ? '1px solid #f1f5f9' : 'none' }}>
                <div style={{ width: 36, height: 36, background: item.bg, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>{item.icon}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#1e293b' }}>{item.title}</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{item.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" style={{ padding: '3.5rem 4rem', background: 'white' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '1.8rem', color: '#1e293b' }}>Complete Medicine Management</h2>
          <p style={{ color: '#64748b', marginTop: '0.5rem' }}>Everything you need to manage your medicines safely and effectively, all in one place.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', maxWidth: 900, margin: '0 auto' }}>
          {features.map((f, i) => (
            <div key={i} style={{ padding: '1.8rem 1.5rem', border: '1px solid #e2e8f0', borderRadius: 14, textAlign: 'center', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 24px rgba(37,99,235,0.12)'; e.currentTarget.style.transform = 'translateY(-3px)'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = ''; e.currentTarget.style.transform = ''; }}>
              <div style={{ width: 52, height: 52, background: f.color, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', margin: '0 auto 1rem' }}>{f.icon}</div>
              <h3 style={{ fontSize: '0.95rem', marginBottom: '0.5rem', color: '#1e293b' }}>{f.title}</h3>
              <p style={{ fontSize: '0.83rem', color: '#64748b', lineHeight: 1.5 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── TEAM 6 SECTION ─────────────────────────────────────────────────────── */}
      <section style={{
        background: 'linear-gradient(135deg, #f8faff 0%, #eef2ff 100%)',
        padding: '3.5rem 4rem',
        borderTop: '1px solid #e2e8f0',
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            background: '#dbeafe', color: '#1d4ed8', borderRadius: 999,
            padding: '0.3rem 1rem', fontSize: '0.82rem', fontWeight: 700,
            marginBottom: '0.8rem', letterSpacing: '0.04em',
          }}>
            👥 TEAM 6 · SRM IST
          </div>
          <h2 style={{ fontSize: '1.8rem', color: '#1e293b', fontFamily: 'Poppins, sans-serif' }}>
            Student Team Members Management
          </h2>
          <p style={{ color: '#64748b', marginTop: '0.5rem', fontSize: '0.9rem' }}>
            MERN Stack Project — Add, view, and explore individual team member profiles.
          </p>
        </div>

        {/* Navigation Buttons */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '3rem' }}>
          <Link
            to="/team/add"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              background: '#2563eb', color: 'white', padding: '0.7rem 1.6rem',
              borderRadius: 10, fontWeight: 700, fontSize: '0.95rem',
              textDecoration: 'none', transition: 'background 0.2s',
              boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#1d4ed8'}
            onMouseLeave={e => e.currentTarget.style.background = '#2563eb'}
          >
            ➕ Add Member
          </Link>
          <Link
            to="/team/members"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              background: 'white', color: '#2563eb', padding: '0.7rem 1.6rem',
              borderRadius: 10, fontWeight: 700, fontSize: '0.95rem',
              textDecoration: 'none', border: '2px solid #2563eb', transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#eff6ff'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'white'; }}
          >
            📋 View Members
          </Link>
          <Link
            to="/team"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              background: 'white', color: '#475569', padding: '0.7rem 1.6rem',
              borderRadius: 10, fontWeight: 700, fontSize: '0.95rem',
              textDecoration: 'none', border: '2px solid #e2e8f0', transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#94a3b8'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; }}
          >
            🏠 Team Home
          </Link>
        </div>

        {/* Team Member Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '1.5rem',
          maxWidth: 860,
          margin: '0 auto 2rem',
        }}>
          {TEAM_MEMBERS.map((m, i) => (
            <div
              key={m.reg}
              style={{
                background: 'white',
                borderRadius: 16,
                padding: '1.8rem 1.5rem',
                textAlign: 'center',
                border: '1px solid #e2e8f0',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(37,99,235,0.12)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'; }}
            >
              {/* Avatar */}
              <div style={{
                width: 64, height: 64, borderRadius: '50%',
                background: ['#dbeafe', '#dcfce7', '#fef3c7'][i],
                color: ['#1d4ed8', '#15803d', '#b45309'][i],
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.5rem', fontWeight: 800, margin: '0 auto 1rem',
                fontFamily: 'Poppins, sans-serif',
              }}>
                {m.initials}
              </div>
              <h3 style={{ fontSize: '1rem', color: '#1e293b', marginBottom: '0.3rem', fontFamily: 'Poppins, sans-serif' }}>{m.name}</h3>
              <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.5rem', fontWeight: 600, letterSpacing: '0.03em' }}>{m.reg}</p>
              <a
                href={`mailto:${m.email}`}
                style={{ fontSize: '0.8rem', color: '#2563eb', textDecoration: 'none', fontWeight: 600 }}
              >
                {m.email}
              </a>
            </div>
          ))}
        </div>

        {/* API Info strip */}
        <div style={{
          maxWidth: 860, margin: '0 auto',
          background: '#1e293b', borderRadius: 14,
          padding: '1.2rem 1.8rem',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexWrap: 'wrap', gap: '0.8rem',
        }}>
          <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.82rem', fontWeight: 600 }}>
            API Endpoints
          </div>
          {[
            { method: 'GET', path: '/api/members' },
            { method: 'GET', path: '/api/members/:id' },
            { method: 'POST', path: '/api/members' },
          ].map((ep, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{
                background: ep.method === 'POST' ? '#16a34a' : '#2563eb',
                color: 'white', fontSize: '0.7rem', fontWeight: 800,
                padding: '0.15rem 0.5rem', borderRadius: 5, letterSpacing: '0.05em',
              }}>{ep.method}</span>
              <code style={{ color: '#94a3b8', fontSize: '0.82rem', fontFamily: 'monospace' }}>{ep.path}</code>
            </div>
          ))}
        </div>
      </section>
      {/* ── END TEAM 6 SECTION ─────────────────────────────────────────────────── */}

      {/* CTA */}
      <section style={{ background: '#2563eb', padding: '3rem 2rem', textAlign: 'center' }}>
        <h2 style={{ color: 'white', fontSize: '1.7rem', marginBottom: '0.6rem' }}>Ready to Take Control of Your Health?</h2>
        <p style={{ color: 'rgba(255,255,255,0.85)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>Join PharmaCare today and never worry about missing a dose or using expired medicine again.</p>
        <Link to="/register" className="btn" style={{ background: 'white', color: '#2563eb', fontWeight: 700, padding: '0.75rem 2rem' }}>Create Free Account</Link>
      </section>

      <Footer />
    </div>
  );
}