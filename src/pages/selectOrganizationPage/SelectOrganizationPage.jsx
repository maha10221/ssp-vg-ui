import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ONBOARDING_BASE } from '../../config';
import './SelectOrganizationPage.css';

const SelectOrganizationPage = () => {
  const [selectedOrgOuid, setSelectedOrgOuid] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const organizations = location.state?.organizations || [];
  const token = location.state?.token || sessionStorage.getItem('accessToken');

  const handleContinue = async (e) => {
    e.preventDefault();
    if (!selectedOrgOuid) return;

    setLoading(true);
    try {
      const selectedOrg = organizations.find(org => org.ouid === selectedOrgOuid);

      const response = await fetch(`${ONBOARDING_BASE}/api/get/establishment/details/by/ouid/${selectedOrgOuid}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch establishment details');
      }

      // Pass the selected organization and details to dashboard
      navigate('/dashboard', {
        state: {
          organization: selectedOrg?.name,
          establishmentDetails: data.result
        }
      });
    } catch (error) {
      console.error("Error:", error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="select-org-page">
      <div className="select-org-card">
        <div className="logo-box">VG</div>
        <h2>Select Establishment</h2>
        <p>Please choose the establishment you want to access.</p>

        <form onSubmit={handleContinue} className="select-org-form">
          <div className="form-group">
            <label htmlFor="organization">Organization</label>
            <select
              id="organization"
              value={selectedOrgOuid}
              onChange={(e) => setSelectedOrgOuid(e.target.value)}
              required
            >
              <option value="" disabled>Select an organization</option>
              {organizations.map((org) => (
                <option key={org.ouid} value={org.ouid}>{org.name}</option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn-primary" disabled={!selectedOrgOuid || loading}>
            {loading ? 'Fetching details...' : 'Continue to Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SelectOrganizationPage;
