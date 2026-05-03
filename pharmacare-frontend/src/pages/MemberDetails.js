import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';

function parseBioFields(bioText = '') {
  const result = {
    aboutProject: '-',
    certificate: '-',
    internship: '-',
    aim: '-',
    hobbies: '-',
  };

  bioText.split('\n').forEach((line) => {
    const [rawKey, ...rawValue] = line.split(':');
    if (!rawKey || !rawValue.length) return;
    const key = rawKey.trim().toLowerCase();
    const value = rawValue.join(':').trim() || '-';

    if (key === 'about project') result.aboutProject = value;
    if (key === 'certificate') result.certificate = value;
    if (key === 'internship') result.internship = value;
    if (key === 'aim') result.aim = value;
    if (key === 'hobbies') result.hobbies = value;
  });

  return result;
}

function parseRole(role = '') {
  const match = role.match(/^(.*?)\s*\((.*?)\)\s*$/);
  if (!match) return { degree: role || '-', year: '-' };
  return {
    degree: match[1] || '-',
    year: match[2] || '-',
  };
}

export default function MemberDetails() {
  const { id } = useParams();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMember = async () => {
      try {
        const res = await api.get(`/members/${id}`);
        setMember(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load member details');
      } finally {
        setLoading(false);
      }
    };
    fetchMember();
  }, [id]);

  const parsed = member ? parseBioFields(member.bio) : null;
  const roleData = member ? parseRole(member.role) : null;
  const hobbies = parsed?.hobbies && parsed.hobbies !== '-'
    ? parsed.hobbies.split(',').map((h) => h.trim()).filter(Boolean)
    : [];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#eef1f5' }}>
      <Navbar authenticated />
      <main style={{ flex: 1, padding: '2rem 1rem 3rem', display: 'flex', justifyContent: 'center' }}>
        <div style={{ width: '100%', maxWidth: 760 }}>
          <div style={{ marginBottom: '1rem', textAlign: 'right' }}>
            <Link to="/members" className="btn btn-outline" style={{ height: 'fit-content' }}>Back to Members</Link>
          </div>

          <div className="card" style={{ borderRadius: 0, overflow: 'hidden' }}>
            {loading && <div style={{ padding: '2rem', color: '#64748b' }}>Loading member details...</div>}
            {error && <div style={{ padding: '2rem', color: '#b91c1c' }}>{error}</div>}
            {member && (
              <div style={{ background: 'white' }}>
                <div style={{ width: '100%', minHeight: 260, background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img src={member.imageUrl} alt={member.name} style={{ width: '100%', height: 260, objectFit: 'cover' }} />
                </div>

                <div style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: '1.6rem', textTransform: 'lowercase' }}>{member.name}</h2>
                  <p style={{ margin: '0.15rem 0 0', color: '#6b7280', fontSize: '0.85rem' }}>{roleData?.degree || '-'} - {roleData?.year || '-'}</p>
                </div>

                <div style={{ padding: '0.4rem 1rem 1.1rem' }}>
                  <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '0.55rem', fontSize: '0.93rem' }}>
                    <strong>Roll Number:</strong> {member.phone || '-'}
                  </div>
                  <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '0.55rem', marginTop: '0.4rem', fontSize: '0.93rem' }}>
                    <strong>Project:</strong> {parsed?.aboutProject || '-'}
                  </div>
                  <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '0.55rem', marginTop: '0.4rem', fontSize: '0.93rem' }}>
                    <strong>Certificate:</strong> {parsed?.certificate || '-'}
                  </div>
                  <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '0.55rem', marginTop: '0.4rem', fontSize: '0.93rem' }}>
                    <strong>Internship:</strong> {parsed?.internship || '-'}
                  </div>
                  <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '0.55rem', marginTop: '0.4rem', fontSize: '0.93rem' }}>
                    <strong>About Your Aim:</strong> {parsed?.aim || '-'}
                  </div>

                  <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '0.7rem', marginTop: '0.55rem' }}>
                    <strong style={{ fontSize: '0.93rem' }}>Hobbies:</strong>
                    <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                      {hobbies.length > 0 ? hobbies.map((hobby, idx) => (
                        <span key={`${hobby}-${idx}`} style={{ background: '#1d4ed8', color: 'white', fontSize: '0.72rem', padding: '0.16rem 0.45rem', borderRadius: 4, textTransform: 'lowercase' }}>
                          {hobby}
                        </span>
                      )) : <span style={{ color: '#6b7280', fontSize: '0.85rem' }}>-</span>}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
