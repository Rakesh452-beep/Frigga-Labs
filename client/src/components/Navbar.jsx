import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
function avatarSrc(user) {
  if (!user?.avatarUrl) return '';
  if (user.avatarUrl.startsWith('http')) return user.avatarUrl;
  return `${API_ORIGIN}${user.avatarUrl}`;
}

export default function Navbar() {
  const { user, logout, incomingRequestCount } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/auth'); };
  const src = avatarSrc(user);

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">CD</span>
          <div className="brand-text">
            <span className="brand-name">Connection Desk</span>
            <span className="brand-tag">Connect. Collaborate. Create.</span>
          </div>
        </Link>

        {user ? (
          <nav className="nav-links">
            <NavLink to="/" end className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>Discover</NavLink>
            <NavLink to="/connections" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
              Connections
              {incomingRequestCount > 0 && <span className="nav-badge" aria-label={`${incomingRequestCount} new notifications`}>{incomingRequestCount}</span>}
            </NavLink>
            <NavLink to="/profile" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>Profile</NavLink>
          </nav>
        ) : <div />}

        <div className="nav-actions">
          {user ? (
            <>
              <div className="user-pill" title={user.email}>
                <span className="avatar avatar-photo-wrap">
                  {src ? <img src={src} alt={user.name} className="avatar-img" /> : (user.name?.charAt(0)?.toUpperCase() || 'U')}
                </span>
                <span className="user-name">{user.name}</span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <a href="#auth" className="btn btn-primary btn-sm">Enter Connection Desk</a>
          )}
        </div>
      </div>
    </header>
  );
}
