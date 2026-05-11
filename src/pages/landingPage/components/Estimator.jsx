import React, { memo } from 'react';

const ServiceRow = memo(({ serviceKey, serviceData, pricing, onToggle, onTxnChange, formatCurrency }) => {
  return (
    <div className={`service-row ${serviceData.enabled ? 'active' : ''}`}>
      <div className="row-toggle">
        <label className="custom-checkbox">
          <input
            type="checkbox"
            checked={serviceData.enabled}
            onChange={() => onToggle(serviceKey)}
          />
          <span className="checkmark"></span>
        </label>
      </div>
      <div className="row-info">
        <div className="row-title">
          <span className="badge-sm">{pricing.code}</span>
          {pricing.name}
        </div>
        <div className="row-sub">
          Setup AED {formatCurrency(pricing.setup)} &middot; Monthly AED {formatCurrency(pricing.monthly)} &middot; AED {pricing.txn.toFixed(2)}/txn
        </div>
      </div>
      <div className="row-slider">
        <input
          type="range"
          min="0"
          max={pricing.maxTxns}
          step="100"
          value={serviceData.txns}
          onChange={(e) => onTxnChange(serviceKey, e.target.value)}
          disabled={!serviceData.enabled}
        />
      </div>
      <div className="row-output">
        <div className="out-val">{formatCurrency(serviceData.txns)} txns</div>
        <div className="out-sub">AED {formatCurrency(serviceData.txns * pricing.txn)}</div>
      </div>
    </div>
  );
});

ServiceRow.displayName = 'ServiceRow';

const Estimator = memo(({ 
  services, 
  hardwareUnits, 
  pricing, 
  hardwarePrice, 
  totals, 
  handleToggle, 
  handleTxnChange, 
  setHardwareUnits, 
  formatCurrency, 
  onRegister 
}) => {
  return (
    <section className="estimator-section" id="pricing">
      <div className="section-container">
        <div className="section-subtitle">COST ESTIMATOR</div>
        <h2 className="section-title">Model your first-month spend.</h2>
        <p className="section-desc">
          Toggle the services you need, estimate monthly transaction volume, and set your fleet<br />
          size. Results update in real time.
        </p>

        <div className="estimator-box">
          <div className="estimator-controls">
            <div className="controls-header">
              <h3>Configure services</h3>
              <span className="price-note">All prices in AED, exclusive of VAT.</span>
              <span className="estimate-badge">● Estimate</span>
            </div>

            <div className="services-list">
              {Object.keys(pricing).map(key => (
                <ServiceRow 
                  key={key}
                  serviceKey={key}
                  serviceData={services[key]}
                  pricing={pricing[key]}
                  onToggle={handleToggle}
                  onTxnChange={handleTxnChange}
                  formatCurrency={formatCurrency}
                />
              ))}

              {/* Hardware Row */}
              <div className="service-row active hardware-row">
                <div className="row-toggle">
                  <div className="hardware-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M4 6h16v12H4z" /></svg>
                  </div>
                </div>
                <div className="row-info">
                  <div className="row-title">ICP National ID Reader</div>
                  <div className="row-sub">One-time hardware purchase &middot; AED 2,500 per unit</div>
                </div>
                <div className="row-slider">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={hardwareUnits}
                    onChange={(e) => setHardwareUnits(parseInt(e.target.value, 10))}
                  />
                </div>
                <div className="row-output">
                  <div className="out-val">{hardwareUnits} units</div>
                  <div className="out-sub">AED {formatCurrency(hardwareUnits * hardwarePrice)}</div>
                </div>
              </div>

            </div>
          </div>

          <div className="estimator-summary">
            <div className="summary-title">FIRST-MONTH TOTAL</div>
            <div className="summary-total">AED {formatCurrency(totals.firstMonthTotal)}</div>

            <div className="summary-breakdown">
              <div className="breakdown-item">
                <span>Setup fees (one-time)</span>
                <span>AED {formatCurrency(totals.setupTotal)}</span>
              </div>
              <div className="breakdown-item">
                <span>Hardware (one-time)</span>
                <span>AED {formatCurrency(totals.hardwareTotal)}</span>
              </div>
              <div className="breakdown-item">
                <span>Monthly base</span>
                <span>AED {formatCurrency(totals.monthlyTotal)}</span>
              </div>
              <div className="breakdown-item">
                <span>Transaction volume</span>
                <span>AED {formatCurrency(totals.txnTotal)}</span>
              </div>
            </div>

            <div className="summary-recurring">
              <span>Recurring monthly</span>
              <span className="highlight-val">AED {formatCurrency(totals.recurringMonthly)}</span>
            </div>

            <button className="btn-primary w-full mt-auto" onClick={onRegister}>Start registration &rarr;</button>
          </div>
        </div>
      </div>
    </section>
  );
});

Estimator.displayName = 'Estimator';

export default Estimator;
