import React, { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from './components/Header';
import Hero from './components/Hero';
import ServicesSection from './components/ServicesSection';
import HardwareSection from './components/HardwareSection';
import Estimator from './components/Estimator';
import Footer from './components/Footer';
import './LandingPage.css';

const PRICING = {
  csv: { setup: 5000, monthly: 2500, txn: 0.75, name: 'Card Status Verification', code: 'CSV', maxTxns: 50000 },
  bio: { setup: 8000, monthly: 5000, txn: 1.50, name: 'Biometric Authentication', code: 'BIO', maxTxns: 50000 },
  pki: { setup: 6000, monthly: 3500, txn: 2.00, name: 'PKI Digital Signature', code: 'PKI', maxTxns: 50000 },
  pdr: { setup: 3000, monthly: 1500, txn: 0.50, name: 'Public Data Read', code: 'PDR', maxTxns: 50000 },
};

const HARDWARE_PRICE = 2500;

const LandingPage = () => {
  const navigate = useNavigate();

  const [services, setServices] = useState({
    csv: { enabled: true, txns: 5000 },
    bio: { enabled: true, txns: 1000 },
    pki: { enabled: false, txns: 0 },
    pdr: { enabled: false, txns: 0 },
  });

  const [hardwareUnits, setHardwareUnits] = useState(10);

  const handleToggle = useCallback((serviceKey) => {
    setServices(prev => ({
      ...prev,
      [serviceKey]: { ...prev[serviceKey], enabled: !prev[serviceKey].enabled }
    }));
  }, []);

  const handleTxnChange = useCallback((serviceKey, value) => {
    setServices(prev => ({
      ...prev,
      [serviceKey]: { ...prev[serviceKey], txns: parseInt(value, 10) }
    }));
  }, []);

  const handleRegister = useCallback(() => {
    navigate('/register');
  }, [navigate]);

  // Calculations memoized
  const totals = useMemo(() => {
    let setupTotal = 0;
    let monthlyTotal = 0;
    let txnTotal = 0;

    Object.keys(services).forEach(key => {
      if (services[key].enabled) {
        setupTotal += PRICING[key].setup;
        monthlyTotal += PRICING[key].monthly;
        txnTotal += services[key].txns * PRICING[key].txn;
      }
    });

    const hardwareTotal = hardwareUnits * HARDWARE_PRICE;
    const recurringMonthly = monthlyTotal + txnTotal;
    const firstMonthTotal = setupTotal + hardwareTotal + recurringMonthly;

    return {
      setupTotal,
      hardwareTotal,
      monthlyTotal,
      txnTotal,
      recurringMonthly,
      firstMonthTotal
    };
  }, [services, hardwareUnits]);

  const formatCurrency = useCallback((val) => {
    return new Intl.NumberFormat('en-AE', { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(val);
  }, []);

  return (
    <div className="landing-page">
      <Header />
      <Hero />
      <ServicesSection />
      <HardwareSection />
      <Estimator 
        services={services}
        hardwareUnits={hardwareUnits}
        pricing={PRICING}
        hardwarePrice={HARDWARE_PRICE}
        totals={totals}
        handleToggle={handleToggle}
        handleTxnChange={handleTxnChange}
        setHardwareUnits={setHardwareUnits}
        formatCurrency={formatCurrency}
        onRegister={handleRegister}
      />
      <Footer />
    </div>
  );
};

export default LandingPage;
