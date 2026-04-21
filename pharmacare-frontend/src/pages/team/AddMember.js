import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './team.css';

const API_BASE = 'http://localhost:5000/api';

export default function AddMember() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    email: '',
    phone: '',
    registrationNumber: '',
    bio: '',
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // ── Validation ──────────────────────────────────────────────────────────────
  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Name is required.';
    if (!formData.role.trim()) errs.role = 'Role is required.';
    if (!formData.email.trim()) {
      errs.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errs.email = 'Enter a valid email address.';
    }
    return errs;
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([k, v]) => data.append(k, v));
      if (image) data.append('image', image);

      await axios.post(`${API_BASE}/members`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSuccessMsg('✅ Member added successfully!');
      setTimeout(() => navigate('/team/members'), 1500);
    } catch (err) {
      setErrors({ submit: err.response?.data?.message || 'Failed to add member. Is the backend running?' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="team-page">
      <header className="team-header compact">
        <div className="team-header-inner">
          <button className="back-btn" onClick={() => navigate('/team')}>← Back</button>
          <h1>Add New Member</h1>
          <p className="team-subtitle">Team 6 — Student Team Members Management</p>
        </div>
      </header>

      <main className="team-main">
        <div className="form-card">
          {successMsg && <div className="alert success">{successMsg}</div>}
          {errors.submit && <div className="alert error">{errors.submit}</div>}

          <form onSubmit={handleSubmit} noValidate>
            {/* Image Upload */}
            <div className="image-upload-section">
              <div className="avatar-preview">
                {preview
                  ? <img src={preview} alt="Preview" />
                  : <span>📷</span>
                }
              </div>
              <label className="file-upload-btn">
                Upload Profile Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  style={{ display: 'none' }}
                />
              </label>
              <small>JPEG, PNG, GIF up to 5MB</small>
            </div>

            <div className="form-grid">
              {/* Name */}
              <div className="form-group">
                <label htmlFor="name">Full Name <span className="required">*</span></label>
                <input
                  id="name" name="name" type="text"
                  placeholder="e.g. Vedant Tiwari"
                  value={formData.name} onChange={handleChange}
                  className={errors.name ? 'input-error' : ''}
                />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>

              {/* Role */}
              <div className="form-group">
                <label htmlFor="role">Role <span className="required">*</span></label>
                <input
                  id="role" name="role" type="text"
                  placeholder="e.g. Team Lead, Developer"
                  value={formData.role} onChange={handleChange}
                  className={errors.role ? 'input-error' : ''}
                />
                {errors.role && <span className="field-error">{errors.role}</span>}
              </div>

              {/* Email */}
              <div className="form-group">
                <label htmlFor="email">Email <span className="required">*</span></label>
                <input
                  id="email" name="email" type="email"
                  placeholder="e.g. vt1646@srmist.edu.in"
                  value={formData.email} onChange={handleChange}
                  className={errors.email ? 'input-error' : ''}
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>

              {/* Phone */}
              <div className="form-group">
                <label htmlFor="phone">Phone Number</label>
                <input
                  id="phone" name="phone" type="tel"
                  placeholder="e.g. +91 99999 99999"
                  value={formData.phone} onChange={handleChange}
                />
              </div>

              {/* Reg Number */}
              <div className="form-group">
                <label htmlFor="registrationNumber">Registration Number</label>
                <input
                  id="registrationNumber" name="registrationNumber" type="text"
                  placeholder="e.g. RA2312704010055"
                  value={formData.registrationNumber} onChange={handleChange}
                />
              </div>
            </div>

            {/* Bio */}
            <div className="form-group full-width">
              <label htmlFor="bio">Bio / Description</label>
              <textarea
                id="bio" name="bio" rows="4"
                placeholder="Short introduction about the member..."
                value={formData.bio} onChange={handleChange}
              />
            </div>

            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={() => navigate('/team')}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Saving...' : '➕ Add Member'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
