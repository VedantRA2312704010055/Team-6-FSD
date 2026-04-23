import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';

export default function AddMember() {
  const [form, setForm] = useState({
    name: '',
    rollNumber: '',
    year: '',
    degree: '',
    aboutProject: '',
    hobbies: '',
    certificate: '',
    internship: '',
    aim: '',
  });
  const [image, setImage] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    setError('');
    if (e.target.files && e.target.files[0]) {
      setImage(e.target.files[0]);
    } else {
      setImage(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.name || !form.rollNumber || !form.year || !form.degree) {
      return setError('Please fill in all required fields.');
    }
    if (!image) {
      return setError('Please upload a profile image.');
    }

    const formData = new FormData();
    const roleValue = `${form.degree}${form.year ? ` (${form.year})` : ''}`;
    const fallbackEmail = `${form.rollNumber.replace(/\s+/g, '').toLowerCase() || 'member'}@team6.local`;
    const bioText = [
      `About Project: ${form.aboutProject || '-'}`,
      `Hobbies: ${form.hobbies || '-'}`,
      `Certificate: ${form.certificate || '-'}`,
      `Internship: ${form.internship || '-'}`,
      `Aim: ${form.aim || '-'}`,
    ].join('\n');

    formData.append('name', form.name);
    formData.append('role', roleValue);
    formData.append('email', fallbackEmail);
    formData.append('phone', form.rollNumber);
    formData.append('bio', bioText);
    formData.append('image', image);

    setLoading(true);
    try {
      await api.post('/members', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccess('Member successfully added. Redirecting to member list...');
      setTimeout(() => navigate('/members'), 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to add member.');
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f3f4f6' }}>
      <Navbar authenticated />
      <main style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: '2rem 1rem 3rem' }}>
        <div className="card" style={{ width: '100%', maxWidth: 480, padding: '1rem 0.9rem', borderRadius: 4, boxShadow: '0 8px 26px rgba(0,0,0,0.08)' }}>
          <h1 style={{ textAlign: 'center', color: '#2563eb', fontSize: '2rem', fontWeight: 600, margin: '0.6rem 0 1rem' }}>Add Team Member</h1>

          {error && <div style={{ marginBottom: '1rem', color: '#b91c1c', background: '#fee2e2', padding: '1rem', borderRadius: 12 }}>{error}</div>}
          {success && <div style={{ marginBottom: '1rem', color: '#047857', background: '#dcfce7', padding: '1rem', borderRadius: 12 }}>{success}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.55rem' }}>
            <div style={{ display: 'grid', gap: '0.6rem' }}>
              <input name="name" value={form.name} onChange={handleChange} className="form-input no-icon" placeholder="Name" required />
            </div>

            <div style={{ display: 'grid', gap: '0.6rem' }}>
              <input name="rollNumber" value={form.rollNumber} onChange={handleChange} className="form-input no-icon" placeholder="Roll Number" required />
            </div>

            <div style={{ display: 'grid', gap: '0.6rem' }}>
              <input name="year" value={form.year} onChange={handleChange} className="form-input no-icon" placeholder="Year" required />
            </div>

            <div style={{ display: 'grid', gap: '0.6rem' }}>
              <input name="degree" value={form.degree} onChange={handleChange} className="form-input no-icon" placeholder="Degree" required />
            </div>

            <div style={{ display: 'grid', gap: '0.6rem' }}>
              <textarea name="aboutProject" value={form.aboutProject} onChange={handleChange} rows="3" className="form-input no-icon" placeholder="About Project"></textarea>
            </div>

            <div style={{ display: 'grid', gap: '0.6rem' }}>
              <input name="hobbies" value={form.hobbies} onChange={handleChange} className="form-input no-icon" placeholder="Hobbies (comma separated)" />
            </div>

            <div style={{ display: 'grid', gap: '0.6rem' }}>
              <input name="certificate" value={form.certificate} onChange={handleChange} className="form-input no-icon" placeholder="Certificate" />
            </div>

            <div style={{ display: 'grid', gap: '0.6rem' }}>
              <input name="internship" value={form.internship} onChange={handleChange} className="form-input no-icon" placeholder="Internship" />
            </div>

            <div style={{ display: 'grid', gap: '0.6rem' }}>
              <textarea name="aim" value={form.aim} onChange={handleChange} rows="3" className="form-input no-icon" placeholder="About Your Aim"></textarea>
            </div>

            <div style={{ display: 'grid', gap: '0.4rem' }}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg"
                onChange={handleImageChange}
                style={{ display: 'none' }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    border: '1px solid #94a3b8',
                    background: '#f8fafc',
                    color: '#111827',
                    borderRadius: 4,
                    padding: '0.3rem 0.65rem',
                    cursor: 'pointer',
                  }}
                >
                  Browse
                </button>
                <span style={{ color: '#475569', fontSize: '0.88rem' }}>
                  {image ? image.name : 'No file selected'}
                </span>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem', justifyContent: 'center', borderRadius: 4, padding: '0.65rem', fontSize: '0.78rem', letterSpacing: '0.06em' }} disabled={loading}>
              {loading ? 'SUBMITTING...' : 'SUBMIT'}
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
