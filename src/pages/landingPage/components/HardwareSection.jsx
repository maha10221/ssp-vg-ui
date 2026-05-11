import React, { memo } from 'react';

const HardwareSection = memo(() => {
  return (
    <section className="hardware-section" id="device">
      <div className="section-container">
        <div className="section-subtitle">CERTIFIED HARDWARE</div>
        <h2 className="section-title">One device. Four capabilities.</h2>
        <p className="section-desc">
          Every branch is equipped with the ICP National ID Reader — a single, certified terminal<br />
          that handles all four validation services.
        </p>

        <div className="hardware-content">
          <div className="hardware-image-box">
            <div className="hardware-image-header">
              <span className="model-label">MODEL: NID-UAE</span>
              <h3 className="hardware-name">ICP National ID Reader</h3>
              <p className="hardware-sub">AED 2,500 per unit &middot; 3-year warranty &middot; firmware OTA</p>
            </div>
            <div className="hardware-schematic">
              <div className="sch-display">[ Display ]</div>
              <div className="sch-row">
                <div className="sch-box">Card slot</div>
                <div className="sch-box">Fingerprint</div>
              </div>
              <div className="sch-zone">NFC / QR zone</div>
            </div>
          </div>

          <div className="hardware-features">
            <div className="feature-item">
              <div className="feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="16" rx="2" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
              </div>
              <div className="feature-text">
                <h4>Physical card slot</h4>
                <p>Contact read of the Emirates ID chip for full PKI and public data operations.</p>
              </div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
              </div>
              <div className="feature-text">
                <h4>NFC reader</h4>
                <p>Contactless authentication when the cardholder prefers tap-to-verify at counters.</p>
              </div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
              </div>
              <div className="feature-text">
                <h4>QR code scanner</h4>
                <p>Credential and delegation QR reads from UAE Pass and ICP-issued verifiers.</p>
              </div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z" /></svg>
              </div>
              <div className="feature-text">
                <h4>Fingerprint sensor</h4>
                <p>FIPS-certified biometric capture paired with ICP's matching service.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

HardwareSection.displayName = 'HardwareSection';

export default HardwareSection;
