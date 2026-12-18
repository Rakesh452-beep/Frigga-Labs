import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const statusTone = { pending: 'amber', accepted: 'green', rejected: 'red' };
const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
function avatarSrc(user) {
  if (!user?.avatarUrl) return '';
  if (user.avatarUrl.startsWith('http')) return user.avatarUrl;
  return `${API_ORIGIN}${user.avatarUrl}`;
}
function Avatar({ user }) {
  const src = avatarSrc(user);
  return (
    <div className="avatar avatar-photo-wrap">
      {src ? <img src={src} alt={user?.name || 'User'} className="avatar-img" /> : (user?.name?.charAt(0)?.toUpperCase() || 'U')}
    </div>
  );
}

export default function ConnectionsPage() {
  const { token, user, refreshNotifications } = useAuth();
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [active, setActive] = useState(null); // selected connection for messages
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [msgLoading, setMsgLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api('/connections', { token });
      setConnections(data.connections || []);
      await refreshNotifications();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line

  const respond = async (id, status) => {
    setError(''); setNotice('');
    try {
      await api(`/connections/${id}`, { method: 'PUT', token, body: { status } });
      setNotice(status === 'accepted' ? 'Request accepted. You are now connected!' : 'Request declined.');
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const openMessages = async (conn) => {
    setActive(conn);
    setMsgLoading(true);
    setError('');
    try {
      const data = await api(`/messages/${conn._id}`, { token });
      setMessages(data.messages || []);
    } catch (err) {
      setError(err.message);
      setMessages([]);
    } finally {
      setMsgLoading(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim() || !active) return;
    try {
      const data = await api(`/messages/${active._id}`, { method: 'POST', token, body: { text } });
      setMessages((m) => [...m, data.message]);
      setText('');
    } catch (err) {
      setError(err.message);
    }
  };

  const otherPerson = (c) => (String(c.requester?._id) === String(user?._id) ? c.recipient : c.requester);
  const isRecipient = (c) => String(c.recipient?._id) === String(user?._id);

  const incoming = connections.filter((c) => isRecipient(c) && c.status === 'pending');
  const outgoing = connections.filter((c) => !isRecipient(c) && c.status === 'pending');
  const accepted = connections.filter((c) => c.status === 'accepted');

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Connections</p>
          <h1>Your collaboration network</h1>
          <p className="muted">Manage requests and message your accepted connections.</p>
        </div>
        <button className="btn btn-ghost" onClick={load}>Refresh</button>
      </div>

      {notice && <div className="alert alert-success">{notice}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="center-block"><div className="spinner" /><p className="muted">Loading connections...</p></div>
      ) : (
        <div className="connections-layout">
          <div className="connections-lists">
            <section className="card section-card">
              <div className="section-head">
                <h3>Incoming requests</h3>
                <span className="count">{incoming.length}</span>
              </div>
              {incoming.length === 0 ? <p className="muted small">No pending incoming requests.</p> : (
                <ul className="list">
                  {incoming.map((c) => {
                    const o = otherPerson(c);
                    return (
                      <li key={c._id} className="list-item">
                        <div className="list-main">
                          <Avatar user={o} />
                          <div>
                            <div className="list-title">{o?.name}</div>
                            <div className="muted small">{c.note || 'Wants to connect'}</div>
                          </div>
                        </div>
                        <div className="list-actions">
                          <button className="btn btn-primary btn-sm" onClick={() => respond(c._id, 'accepted')}>Accept</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => respond(c._id, 'rejected')}>Decline</button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="card section-card">
              <div className="section-head">
                <h3>Sent requests</h3>
                <span className="count">{outgoing.length}</span>
              </div>
              {outgoing.length === 0 ? <p className="muted small">No pending sent requests.</p> : (
                <ul className="list">
                  {outgoing.map((c) => {
                    const o = otherPerson(c);
                    return (
                      <li key={c._id} className="list-item">
                        <div className="list-main">
                          <Avatar user={o} />
                          <div>
                            <div className="list-title">{o?.name}</div>
                            <div className="muted small">Awaiting response</div>
                          </div>
                        </div>
                        <span className={`badge badge-${statusTone[c.status]}`}>{c.status}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="card section-card">
              <div className="section-head">
                <h3>Accepted connections</h3>
                <span className="count">{accepted.length}</span>
              </div>
              {accepted.length === 0 ? <p className="muted small">No accepted connections yet. Discover students to get started.</p> : (
                <ul className="list">
                  {accepted.map((c) => {
                    const o = otherPerson(c);
                    return (
                      <li key={c._id} className={`list-item clickable ${active?._id === c._id ? 'active-row' : ''}`} onClick={() => openMessages(c)}>
                        <div className="list-main">
                          <Avatar user={o} />
                          <div>
                            <div className="list-title">{o?.name}</div>
                            <div className="muted small">{(o?.skills || []).slice(0, 3).join(', ') || o?.email}</div>
                          </div>
                        </div>
                        <span className="badge badge-green">connected</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>

          <section className="card messages-card">
            <div className="section-head">
              <h3>Messages</h3>
              {active && <span className="muted small">with {otherPerson(active)?.name}</span>}
            </div>
            {!active ? (
              <div className="empty-chat">
                <p className="muted">Select an accepted connection to start messaging.</p>
              </div>
            ) : (
              <>
                <div className="messages">
                  {msgLoading ? <p className="muted small">Loading messages...</p> :
                    messages.length === 0 ? <p className="muted small">No messages yet. Say hello!</p> :
                    messages.map((m) => {
                      const mine = String(m.sender?._id || m.sender) === String(user?._id);
                      return (
                        <div key={m._id} className={`msg ${mine ? 'mine' : 'theirs'}`}>
                          <div className="msg-meta">{mine ? 'You' : m.sender?.name}</div>
                          <div className="msg-bubble">{m.text}</div>
                        </div>
                      );
                    })}
                </div>
                <form className="msg-form" onSubmit={sendMessage}>
                  <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message..." maxLength={1000} />
                  <button className="btn btn-primary" type="submit">Send</button>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

