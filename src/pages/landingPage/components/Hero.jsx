import React, { memo } from 'react';
import { useNavigate } from 'react-router-dom';

const Hero = memo(() => {
  const navigate = useNavigate();
  return (
    <section className="hero-section">
      <div className="hero-container">
        <div className="badge">
          <span className="dot"></span> CERTIFIED NATIONAL IDENTITY VALIDATION
        </div>
        <h1 className="hero-title">
          A single gateway for Emirates ID<br />
          verification across every<br />
          establishment in the UAE.
        </h1>
        <p className="hero-description">
          Subscribe your establishment to ICP's four validation services, deploy certified readers to<br />
          every branch, and reconcile transactions through one audited portal.
        </p>
        <div className="hero-buttons">
          <button className="btn-primary" onClick={() => navigate('/register')} >Start onboarding</button>
        </div> 

        <div className="hero-stats">
          <div className="stat-item">
            <div className="stat-value">142K</div>
            <div className="stat-label">VALIDATIONS PER DAY</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">99.97%</div>
            <div className="stat-label">UPTIME SLA</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">248</div>
            <div className="stat-label">ESTABLISHMENTS ONBOARDED</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">1.2K+</div>
            <div className="stat-label">DEVICES IN PRODUCTION</div>
          </div>
        </div>
      </div>
    </section>
  );
});

Hero.displayName = 'Hero';

export default Hero;
