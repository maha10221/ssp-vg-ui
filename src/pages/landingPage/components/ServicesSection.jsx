import React, { memo } from 'react';

const ServicesSection = memo(() => {
  return (
    <section className="services-section" id="services">
      <div className="section-container">
        <div className="section-subtitle">FOUR IDENTITY SERVICES</div>
        <h2 className="section-title">Pick the validation capabilities your establishment needs.</h2>
        <p className="section-desc">
          Every service is backed by the national identity registry and billed per transaction.<br />
          Enable or disable services at any point in your subscription.
        </p>

        <div className="services-grid">
          {/* CSV Card */}
          <div className="service-card">
            <div className="card-header">
              <span className="service-badge">CSV</span>
              <span className="service-index">01 / 04</span>
            </div>
            <h3 className="card-title">Card Status Verification</h3>
            <p className="card-desc">Real-time verification of Emirates ID card validity, expiry and status against the national registry.</p>
            <div className="card-pricing">
              <div className="price-item">
                <div className="price-label">SETUP</div>
                <div className="price-val">AED 5,000</div>
              </div>
              <div className="price-item">
                <div className="price-label">MONTHLY</div>
                <div className="price-val">AED 2,500</div>
              </div>
              <div className="price-item full-width">
                <div className="price-label">PER TRANSACTION</div>
                <div className="price-val">AED 0.75</div>
              </div>
            </div>
          </div>

          {/* BIO Card */}
          <div className="service-card">
            <div className="card-header">
              <span className="service-badge">BIO</span>
              <span className="service-index">02 / 04</span>
            </div>
            <h3 className="card-title">Biometric Authentication</h3>
            <p className="card-desc">Fingerprint and facial recognition matched against ICP biometric records for identity assurance.</p>
            <div className="card-pricing">
              <div className="price-item">
                <div className="price-label">SETUP</div>
                <div className="price-val">AED 8,000</div>
              </div>
              <div className="price-item">
                <div className="price-label">MONTHLY</div>
                <div className="price-val">AED 5,000</div>
              </div>
              <div className="price-item full-width">
                <div className="price-label">PER TRANSACTION</div>
                <div className="price-val">AED 1.50</div>
              </div>
            </div>
          </div>

          {/* PKI Card */}
          <div className="service-card">
            <div className="card-header">
              <span className="service-badge">PKI</span>
              <span className="service-index">03 / 04</span>
            </div>
            <h3 className="card-title">PKI Digital Signature</h3>
            <p className="card-desc">Legally-binding document signing using national PKI certificates stored on the Emirates ID chip.</p>
            <div className="card-pricing">
              <div className="price-item">
                <div className="price-label">SETUP</div>
                <div className="price-val">AED 6,000</div>
              </div>
              <div className="price-item">
                <div className="price-label">MONTHLY</div>
                <div className="price-val">AED 3,500</div>
              </div>
              <div className="price-item full-width">
                <div className="price-label">PER TRANSACTION</div>
                <div className="price-val">AED 2.00</div>
              </div>
            </div>
          </div>

          {/* PDR Card */}
          <div className="service-card">
            <div className="card-header">
              <span className="service-badge">PDR</span>
              <span className="service-index">04 / 04</span>
            </div>
            <h3 className="card-title">Public Data Read</h3>
            <p className="card-desc">Access to public identity fields: name, nationality, DOB, gender and photo from the Emirates ID chip.</p>
            <div className="card-pricing">
              <div className="price-item">
                <div className="price-label">SETUP</div>
                <div className="price-val">AED 3,000</div>
              </div>
              <div className="price-item">
                <div className="price-label">MONTHLY</div>
                <div className="price-val">AED 1,500</div>
              </div>
              <div className="price-item full-width">
                <div className="price-label">PER TRANSACTION</div>
                <div className="price-val">AED 0.50</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

ServicesSection.displayName = 'ServicesSection';

export default ServicesSection;
