import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

function avatarSrc(user) {
  if (!user?.avatarUrl) return '';
  if (user.avatarUrl.startsWith('http')) return user.avatarUrl;
  return `${API_ORIGIN}${user.avatarUrl}`;
}

export default function ProfilePage() {
  const { token, user, setUser } = useAuth();
  const [form, setForm] = useState({ name: '', bio: '', skills: '', availability: 'available', location: '', interests: '' });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        bio: user.bio || '',
        skills: (user.skills || []).join(', '),
        availability: user.availability || 'available',
        location: user.location || '',
        interests: (user.interests || []).join(', '),
      });
    }
  }, [user]);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true); setMsg(''); setError('');
    try {
      const payload = {
        name: form.name.trim(),
        bio: form.bio.trim(),
        location: form.location.trim(),
        availability: form.availability,
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
        interests: form.interests.split(',').map((s) => s.trim()).filter(Boolean),
      };
      const data = await api('/users/me', { method: 'PUT', token, body: payload });
      setUser(data.user);
      setMsg('Profile saved successfully.');
    } catch (err) {
      setError(err.details ? `${err.message}: ${err.details.join(', ')}` : err.message);
    } finally {
      setSaving(false);
    }
  };

  const onAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(''); setMsg('');
    if (file.size > 2 * 1024 * 1024) { setError('Image is too large. Max size is 2MB.'); return; }
    const fd = new FormData();
    fd.append('avatar', file);
    setUploading(true);
    try {
      const data = await api('/users/me/avatar', { method: 'POST', token, body: fd, formData: true });
      setUser(data.user);
      setMsg('Profile photo updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const src = avatarSrc(user);

  return (
    <div className="page page-narrow">
      <div className="page-header">
        <div>
          <p className="eyebrow">Profile</p>
          <h1>Your Profile</h1>
          <p className="muted">Let others discover your skills and connect with you.</p>
        </div>
      </div>

      <div className="card profile-card">
        <div className="profile-top">
          <div className="avatar avatar-xl avatar-photo-wrap">
            {src ? <img src={src} alt={user?.name || 'Profile'} className="avatar-img" /> : (user?.name?.charAt(0)?.toUpperCase() || 'U')}
          </div>
          <div className="profile-top-info">
            <h2>{user?.name}</h2>
            <p className="muted">{user?.email}</p>
            <div className="upload-row">
              <label className={`btn btn-ghost btn-sm upload-btn ${uploading ? 'disabled' : ''}`}>
                {uploading ? 'Uploading...' : 'Upload profile photo'}
                <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={onAvatarChange} disabled={uploading} hidden />
              </label>
              <span className="muted small">JPG, PNG, WEBP or GIF (max 2MB)</span>
            </div>
          </div>
        </div>

        <form className="form" onSubmit={save}>
          <label className="field">
            <span>Full name</span>
            <input name="name" value={form.name} onChange={onChange} required minLength={2} />
          </label>
          <div className="field-row">
            <label className="field">
              <span>Availability Status</span>
              <select name="availability" value={form.availability} onChange={onChange}>
                <option value="available">Available</option>
                <option value="open-to-collab">Open to collaborate</option>
                <option value="busy">Not Available</option>
              </select>
            </label>
            <label className="field">
              <span>Location</span>
              <input name="location" value={form.location} onChange={onChange} placeholder="City / Campus" />
            </label>
          </div>
          <label className="field">
            <span>Bio / Interests</span>
            <textarea name="bio" value={form.bio} onChange={onChange} rows={4} maxLength={280} placeholder="Tell other students what you're working on or learning." />
          </label>
          <label className="field">
            <span>Skills</span>
            <input name="skills" value={form.skills} onChange={onChange} placeholder="Add skills (comma separated), e.g. React, UI/UX Design" />
            <span className="muted small">Tip: separate skills with commas.</span>
          </label>
          <label className="field">
            <span>Interests</span>
            <input name="interests" value={form.interests} onChange={onChange} placeholder="Hackathons, Open source, AI" />
          </label>
          {msg && <div className="alert alert-success">{msg}</div>}
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-actions">
            <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving Profile...' : 'Save Profile'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
