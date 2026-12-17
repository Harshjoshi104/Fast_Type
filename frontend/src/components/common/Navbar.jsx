import { Link, NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

const linkClass = ({ isActive }) => `ft-nav-link${isActive ? ' is-active' : ''}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="ft-nav">
      <nav className="ft-nav-inner" aria-label="Main navigation">
        <Link to="/" className="ft-brand" aria-label="Fast Type home">
          <span className="ft-brand-mark" aria-hidden="true">ft</span>
          <span className="ft-brand-text">
            fast<span className="ft-brand-accent">type</span>
          </span>
        </Link>

        <div className="ft-nav-links">
          <NavLink to="/" className={linkClass} end>
            Practice
          </NavLink>
          {user && (
            <>
              <NavLink to="/dashboard" className={linkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/history" className={linkClass}>
                History
              </NavLink>
              <NavLink to="/profile" className={linkClass}>
                Profile
              </NavLink>
            </>
          )}
        </div>

        <div className="ft-nav-actions">
          {user ? (
            <>
              <span className="ft-nav-user" title={user.email}>
                {user.name}
              </span>
              <button type="button" className="ft-btn ft-btn-ghost ft-btn-sm" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="ft-nav-link">
                Log in
              </Link>
              <Link to="/register" className="ft-btn ft-btn-primary ft-btn-sm">
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
