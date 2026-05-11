import React, { memo } from 'react';
import { useNavigate } from 'react-router-dom';

const Header = memo(() => {
  const navigate = useNavigate();
  return (
    <header className="header">
      <div className="header-container">
        <div className="logo-section">
          <div className="logo-box">VG</div>
          <div className="logo-text">
            <span className="logo-title">Validation Gateway</span>
            <span className="logo-subtitle">ICP - FEDERAL AUTHORITY</span>
          </div>
        </div>
        <nav className="main-nav">
          <a href="#services">Services</a>
          <a href="#device">Device</a>
          <a href="#pricing">Pricing</a>
          <a href="#compliance">Compliance</a>
          <a href="#developers">Developers</a>
        </nav>
        <div className="header-actions">
          <button className="btn-signin" onClick={() => navigate('/login')}>Sign in</button>
          <button className="btn-register" onClick={() => navigate('/register')}>Register establishment</button>
        </div>
      </div>
    </header>
  );
});

Header.displayName = 'Header';

export default Header;
