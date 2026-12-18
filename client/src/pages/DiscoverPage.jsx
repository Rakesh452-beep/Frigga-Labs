import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const availabilityLabel = { available: 'Available', busy: 'Not Available', 'open-to-collab': 'Open to Collaborate' };
const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
function avatarSrc(user) {
  if (!user?.avatarUrl) return '';
  if (user.avatarUrl.startsWith('http')) return user.avatarUrl;
  return `${API_ORIGIN}${user.avatarUrl}`;
}

export default function DiscoverPage() {
  const { token, user, refreshNotifications } = useAuth();
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState('');
  const [skillFilter, setSkillFilter] = useState('All Skills');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [sendingTo, setSendingTo] = useState('');
  const [connectionMap, setConnectionMap] = useState({}); // otherUserId -> { status, direction }

  const loadConnections = async () => {
    try {
      const data = await api('/connections', { token });
      const map = {};
      (data.connections || []).forEach((c) => {
        const requesterId = String(c.requester?._id || c.requester);
        const recipientId = String(c.recipient?._id || c.recipient);
        const myId = String(user?._id);
        const otherId = requesterId === myId ? recipientId : requesterId;
        if (!otherId || otherId === myId) return;
        // keep the most relevant status (accepted > pending > rejected)
        const prev = map[otherId];
        const rank = { accepted: 3, pending: 2, rejected: 1 };
        if (!prev || (rank[c.status] || 0) >= (rank[prev.status] || 0)) {
          map[otherId] = { status: c.status, direction: requesterId === myId ? 'outgoing' : 'incoming' };
        }
      });
      setConnectionMap(map);
    } catch {
      // non-blocking; discover still works without status map
    }
  };

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (skillFilter !== 'All Skills') params.set('skill', skillFilter);
      const data = await api(`/users?${params.toString()}`, { token });
      setUsers(data.users || []);
      await loadConnections();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line

  const allSkills = useMemo(() => {
    const set = new Set();
    users.forEach((u) => (u.skills || []).forEach((s) => s && set.add(s)));
    return ['All Skills', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [users]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return users.filter((u) => {
      const matchesSkill = skillFilter === 'All Skills' || (u.skills || []).some((s) => s.toLowerCase() === skillFilter.toLowerCase());
      const hay = [u.name, u.bio, u.location, ...(u.skills || []), ...(u.interests || [])].join(' ').toLowerCase();
      const matchesQ = !query || hay.includes(query);
      return matchesSkill && matchesQ;
    });
  }, [users, q, skillFilter]);

  const stats = useMemo(() => {
    const total = users.length;
    const available = users.filter((u) => u.availability === 'available' || u.availability === 'open-to-collab').length;
    const skills = new Set();
    users.forEach((u) => (u.skills || []).forEach((s) => skills.add(s.toLowerCase())));
    return { total, available, uniqueSkills: skills.size };
  }, [users]);

  const connect = async (recipientId) => {
    setSendingTo(recipientId); setNotice(''); setError('');
    try {
      await api('/connections', { method: 'POST', token, body: { recipientId, note: "Hi! I'd like to connect on Connection Desk." } });
      setConnectionMap((m) => ({ ...m, [String(recipientId)]: { status: 'pending', direction: 'outgoing' } }));
      setNotice('Connection request sent.');
    } catch (err) {
      // If already connected/pending, reflect it in UI
      if (err.status === 409) {
        await loadConnections();
      }
      setError(err.message);
    } finally {
      setSendingTo('');
    }
  };

  return (
    <div className="page">
      <section className="discover-hero card hero-card">
        <div className="discover-hero-inner">
          <p className="eyebrow">Student Networking</p>
          <h1 className="hero-title">Find Your Perfect<br /><span className="accent">Collaborator</span></h1>
          <p className="muted hero-copy-sm">Search by skills, connect with students, and build something amazing together.</p>
        </div>
      </section>

      <section className="stats-row">
        <div className="card stat-box"><div className="stat-box-value">{stats.total}</div><div className="stat-box-label">Total Students</div></div>
        <div className="card stat-box"><div className="stat-box-value">{stats.available}</div><div className="stat-box-label">Available Now</div></div>
        <div className="card stat-box"><div className="stat-box-value">{stats.uniqueSkills}</div><div className="stat-box-label">Unique Skills</div></div>
      </section>

      <section className="card cta-banner">
        <div>
          <h3>Let others discover your skills and connect with you.</h3>
          <p className="muted small">Keep your profile updated so the right collaborators can find you.</p>
        </div>
        <div className="cta-actions">
          <Link to="/profile" className="btn btn-primary">{user?.skills?.length ? 'Edit Profile' : 'Create Profile'}</Link>
          <Link to="/connections" className="btn btn-ghost">Connections</Link>
        </div>
      </section>

      <section className="card filters">
        <div className="filters-form discover-filters">
          <label className="field search-field">
            <span>Search</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, skill, or interest..." />
          </label>
          <label className="field">
            <span>All Skills</span>
            <select value={skillFilter} onChange={(e) => setSkillFilter(e.target.value)}>
              {allSkills.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <div className="filter-actions">
            <button className="btn btn-primary" onClick={load}>Refresh</button>
          </div>
        </div>
      </section>

      {notice && <div className="alert alert-success">{notice}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="center-block"><div className="spinner" /><p className="muted">Loading profiles...</p></div>
      ) : filtered.length === 0 ? (
        <div className="empty card">
          <h3>No profiles found</h3>
          <p className="muted">Try a different search or skill filter.</p>
        </div>
      ) : (
        <div className="grid">
          {filtered.map((u) => {
            const conn = connectionMap[String(u._id)];
            const isConnected = conn?.status === 'accepted';
            const isPendingOut = conn?.status === 'pending' && conn.direction === 'outgoing';
            const isPendingIn = conn?.status === 'pending' && conn.direction === 'incoming';
            const isRejected = conn?.status === 'rejected';
            return (
            <article key={u._id} className="card student-card">
              <div className="student-top">
                <div className="avatar avatar-lg avatar-photo-wrap">
                  {avatarSrc(u) ? <img src={avatarSrc(u)} alt={u.name} className="avatar-img" /> : (u.name?.charAt(0)?.toUpperCase() || 'U')}
                </div>
                <div className="student-meta">
                  <h3 className="student-name">{u.name}</h3>
                  <p className="muted small">{u.location || 'Student'}</p>
                </div>
                <span className={`badge ${u.availability === 'busy' ? 'badge-amber' : 'badge-green'}`}>
                  {availabilityLabel[u.availability] || 'Available'}
                </span>
              </div>
              <p className="student-bio">{u.bio || 'No bio added yet.'}</p>
              <div className="skills">
                {(u.skills && u.skills.length ? u.skills : ['No skills added']).slice(0, 6).map((s) => (
                  <span key={s} className="skill-chip">{s}</span>
                ))}
              </div>
              <div className="card-footer">
                <span className="muted small">{(u.interests || []).slice(0, 2).join(', ') || u.email}</span>
                {isConnected ? (
                  <button className="btn btn-connected btn-sm" disabled>✓ Connected</button>
                ) : isPendingOut ? (
                  <button className="btn btn-ghost btn-sm" disabled>Pending</button>
                ) : isPendingIn ? (
                  <Link to="/connections" className="btn btn-primary btn-sm">Respond</Link>
                ) : isRejected ? (
                  <button className="btn btn-ghost btn-sm" disabled>Request Declined</button>
                ) : (
                  <button className="btn btn-primary btn-sm" onClick={() => connect(u._id)} disabled={sendingTo === u._id}>
                    {sendingTo === u._id ? 'Sending...' : 'Connect'}
                  </button>
                )}
              </div>
            </article>
          );
          })}
        </div>
      )}
    </div>
  );
}
