import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaGithub, FaMoon, FaSun, FaShieldAlt } from 'react-icons/fa';

const Navbar = ({ theme, toggleTheme }) => {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'active font-weight-bold' : '';
  };

  return (
    <nav className="navbar navbar-expand-lg sticky-top shadow-sm py-3" style={{
      background: 'var(--navbar-bg)',
      backdropFilter: 'var(--glass-blur)',
      borderBottom: '1px solid var(--card-border)',
      transition: 'background 0.3s, border 0.3s'
    }}>
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/" style={{ color: 'var(--text-color)', fontWeight: 800, fontFamily: 'Outfit' }}>
          <FaShieldAlt className="text-primary fs-3" />
          <span>Veri<span className="text-primary">Fact</span></span>
        </Link>
        
        <button 
          className="navbar-toggler" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarNav" 
          aria-controls="navbarNav" 
          aria-expanded="false" 
          aria-label="Toggle navigation"
          style={{ border: 'none' }}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav mx-auto gap-1 gap-lg-3 my-2 my-lg-0">
            <li className="nav-item">
              <Link className={`nav-link px-3 rounded-pill transition-all ${isActive('/')}`} to="/" style={{ color: 'var(--text-color)' }}>
                Home
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link px-3 rounded-pill transition-all ${isActive('/dashboard')}`} to="/dashboard" style={{ color: 'var(--text-color)' }}>
                Dashboard
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link px-3 rounded-pill transition-all ${isActive('/about')}`} to="/about" style={{ color: 'var(--text-color)' }}>
                About
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link px-3 rounded-pill transition-all ${isActive('/contact')}`} to="/contact" style={{ color: 'var(--text-color)' }}>
                Contact
              </Link>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-3">
            {/* Theme Toggle Button */}
            <button 
              onClick={toggleTheme} 
              className="btn btn-sm d-flex align-items-center justify-content-center p-2 rounded-circle border-0" 
              style={{ 
                background: 'rgba(var(--primary-rgb), 0.1)', 
                color: 'var(--primary)', 
                width: '38px', 
                height: '38px' 
              }}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <FaSun className="fs-5 text-warning" /> : <FaMoon className="fs-5" />}
            </button>

            {/* GitHub Repo Button */}
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn btn-outline-primary btn-sm d-flex align-items-center gap-2 px-3 py-2 rounded-pill font-weight-600"
            >
              <FaGithub />
              <span>GitHub</span>
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
