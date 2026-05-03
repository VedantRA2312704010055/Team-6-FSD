import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';

export default function ViewMembers() {
  const [members, setMembers] = useState([]);
  const [showMembers, setShowMembers] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const res = await api.get('/members');
        setMembers(res.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to fetch members');
      } finally {
        setLoading(false);
      }
    };
    fetchMembers();
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: showMembers ? '#f3f4f6' : '#1f242d' }}>
      <Navbar authenticated />
      <main style={{ flex: 1, padding: '2rem 1.25rem 3rem' }}>
        {!showMembers && (
          <section style={{ minHeight: 'calc(100vh - 170px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: '100%', maxWidth: 500, textAlign: 'center' }}>
            <h1 style={{ color: '#e5e7eb', letterSpacing: '0.08em', fontSize: '2.7rem', fontWeight: 500, marginBottom: '0.55rem' }}>TEAM 6</h1>
            <p style={{ color: '#9ca3af', fontSize: '0.92rem', marginBottom: '1.25rem' }}>Welcome to the Team 6 Team Management</p>

            <div style={{ margin: '0 auto', maxWidth: 340, borderRadius: 12, background: '#1d4ed8', padding: '1rem 0.9rem', boxShadow: '0 22px 65px rgba(0,0,0,0.35)' }}>
              <div style={{ color: 'white', fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.8rem' }}>Manage Team</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                <Link to="/members/add" className="btn" style={{ background: '#f3f4f6', color: '#1f2937', borderRadius: 8, padding: '0.65rem 0.7rem', fontWeight: 700, justifyContent: 'center' }}>Add Member</Link>
                <button type="button" className="btn" onClick={() => setShowMembers(true)} style={{ background: '#f3f4f6', color: '#1f2937', borderRadius: 8, padding: '0.65rem 0.7rem', fontWeight: 700, justifyContent: 'center' }}>View Members</button>
              </div>
            </div>
          </div>
          </section>
        )}

        {showMembers && (
          <section style={{ maxWidth: 1200, margin: '0 auto' }}>
            <h2 style={{ textAlign: 'center', color: '#2563eb', letterSpacing: '0.03em', marginBottom: '1.2rem' }}>MEET OUR AMAZING TEAM</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
          {loading && <div style={{ gridColumn: '1 / -1', color: '#64748b' }}>Loading members...</div>}
          {error && <div style={{ gridColumn: '1 / -1', color: '#b91c1c' }}>{error}</div>}
          {!loading && !members.length && !error && <div style={{ gridColumn: '1 / -1', color: '#475569' }}>No members found. Add the first member using the Add Member button.</div>}

          {members.map((member) => (
            <div key={member._id} className="card" style={{ borderRadius: 2, overflow: 'hidden', minHeight: 320, display: 'flex', flexDirection: 'column', boxShadow: '0 6px 20px rgba(0,0,0,0.12)' }}>
              <div style={{ width: '100%', minHeight: 180, background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.35rem' }}>
                <img src={member.imageUrl} alt={member.name} style={{ width: '100%', height: 180, objectFit: 'contain', background: '#e2e8f0' }} />
              </div>
              <div style={{ padding: '0.8rem 1rem 1rem', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.45rem' }}>
                <div style={{ width: '100%', textAlign: 'center' }}>
                  <h2 style={{ fontSize: '1rem', marginBottom: 3, textTransform: 'lowercase' }}>{member.name}</h2>
                  <p style={{ margin: 0, color: '#64748b', fontSize: '0.78rem' }}>Roll Number: {member.phone || '-'}</p>
                </div>
                <Link to={`/members/${member._id}`} className="btn" style={{ marginTop: '0.4rem', width: 'fit-content', background: '#2563eb', color: 'white', padding: '0.32rem 0.72rem', borderRadius: 4, fontSize: '0.68rem', fontWeight: 700 }}>VIEW DETAILS</Link>
              </div>
            </div>
          ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
