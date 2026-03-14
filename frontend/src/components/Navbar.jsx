import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
       <Link to="/">⚡ EventPulse</Link>
      </div>
      <div className="navbar-links">
        <Link to="/">Events</Link>
        {user ? (
          <>
            <Link to="/create-event">+ Create Event</Link>
            <Link to="/my-events">My Events</Link>
            <span className="nav-user">👤 {user.name}</span>
            <button onClick={handleLogout} className="btn-logout">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
