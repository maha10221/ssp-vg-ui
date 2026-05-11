import React, { useState, useEffect } from 'react';
import { fetchCategories } from '../../../services/api';
import { LuChevronDown } from 'react-icons/lu';

const TechnicalPartnerForm = ({ hasPartner, setHasPartner, formData, setFormData }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showErrors, setShowErrors] = useState(false);
  const [mobileError, setMobileError] = useState('');

  const validateForm = () => {
    if (!hasPartner) return true;
    const newErrors = {};

    if (!formData.estabDept) newErrors.estabDept = 'Department is required';

    if (!formData.estabName) {
      newErrors.estabName = 'Establishment Name is required';
    } else if (formData.estabName.length < 2 || formData.estabName.length > 15) {
      newErrors.estabName = 'Min 2 and Max 100 characters';
    }

    if (!formData.estabNo) {
      newErrors.estabNo = 'Establishment Number is required';
    } else if (formData.estabNo.length < 2 || formData.estabNo.length > 15) {
      newErrors.estabNo = 'Min 2 and Max 15 characters';
    }

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (formData.telephone) {
      if (formData.telephone.length !== 8) {
        newErrors.telephone = 'Must be exactly 8 digits';
      }
    }

    if (!formData.mobile) {
      newErrors.mobile = 'Mobile Number is required';
    } else if (!formData.mobile.startsWith('5')) {
      newErrors.mobile = 'Enter correct mobile number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
    if (showErrors) {
      validateForm();
    }
  }, [formData, hasPartner]);

  // Expose validation to parent
  useEffect(() => {
    const formElement = document.getElementById('technical-partner-form');
    if (formElement) {
      formElement.validateForm = () => {
        setShowErrors(true);
        return validateForm();
      };
    }
  }, [formData, hasPartner]);

  const handleEstNameChange = (e) => {
    let value = e.target.value.replace(/[^a-zA-Z0-9 ]/g, '');
    setFormData(prev => ({ ...prev, estabName: value }));
  };

  const handleEstNumberChange = (e) => {
    // Allow alphabets and numbers, max 15
    const value = e.target.value.replace(/[^a-zA-Z0-9]/g, '').substring(0, 15);
    setFormData(prev => ({ ...prev, estabNo: value }));
  };

  const handleMobileNumberChange = (e) => {
    const val = e.target.value;
    if (/[^\d]/.test(val)) {
      setMobileError('Only numbers accepted');
    } else {
      setMobileError('');
    }
    let value = val.replace(/\D/g, '');
    if (value.length > 9) value = value.substring(0, 9);
    setFormData(prev => ({ ...prev, mobile: value }));
  };

  const handleFieldChange = (field, value) => {
    if (field === 'telephone') {
      value = value.replace(/\D/g, '').substring(0, 8);
    }
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleMobileBlur = () => {
    if (formData.mobile.length > 0 && formData.mobile.length < 9) {
      setMobileError('Must be exactly 9 digits');
    }
  };

  useEffect(() => {
    if (hasPartner) {
      const getCategories = async () => {
        setLoading(true);
        try {
          const data = await fetchCategories();
          if (data.success) {
            setCategories(data.result);
          }
        } catch (error) {
          console.error("Error fetching categories:", error);
        } finally {
          setLoading(false);
        }
      };
      getCategories();
    }
  }, [hasPartner]);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-400">
      <div className="mb-6">
        <h2 className="m-0 mb-1.5 text-[24px] font-[800] text-[#0f172a] tracking-tight">Technical Partner</h2>
        <p className="m-0 text-[13px] text-[#64748b] leading-relaxed max-w-[650px] font-medium">
          If a certified technical partner will integrate on your behalf, add their details. You can skip this and add one later.
        </p>
      </div>

      <div className="bg-white border border-[#e2e8f0] rounded-lg p-6 shadow-[0_1px_2px_0_rgba(0,0,0,0.03)] transition-all">
        {/* Toggle Box */}
        <div className="bg-[#f8fafc] border border-[#e2e8f0] rounded-[4px] p-4 flex items-center gap-5 transition-all">
          <button
            onClick={() => setHasPartner(!hasPartner)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${hasPartner ? 'bg-[#c5a04d]' : 'bg-[#cbd5e1]'}`}
          >
            <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${hasPartner ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
          <div className="flex-1">
            <h4 className="m-0 mb-0.5 text-[14px] font-[800] text-[#0f172a] tracking-tight">Have Technical Partner</h4>
            <p className="m-0 text-[12px] text-[#64748b] font-medium leading-tight">A third party will handle technical integration with the Validation Gateway on your behalf.</p>
          </div>
        </div>

        {hasPartner && (
          <form id="technical-partner-form" className="mt-6 flex flex-col gap-4 animate-in slide-in-from-top-2 duration-300" autoComplete="nope">
            {loading ? (
              // Skeleton Loader for Form Fields
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 animate-pulse">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className={`flex flex-col gap-1.5 ${i === 2 ? 'md:col-span-2' : ''}`}>
                    <div className="h-4 bg-slate-100 rounded w-1/3 mb-1"></div>
                    <div className="h-9 bg-slate-50 border border-slate-100 rounded"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-[800] text-[#0f172a]">Establishment Department <span className="text-red-500 ml-1">*</span></label>
                  <div className="relative">
                    <select
                      className={`w-full h-9 px-3 bg-white border rounded text-[13px] text-[#0f172a] outline-none focus:ring-2 focus:ring-[#c5a04d]/5 transition-all appearance-none cursor-pointer ${errors.estabDept ? 'border-red-500' : 'border-[#cbd5e1] focus:border-[#c5a04d]'}`}
                      value={formData.estabDept}
                      onChange={(e) => handleFieldChange('estabDept', e.target.value)}
                      required
                    >
                      <option value="" disabled>Select department...</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.categoryName}>{cat.labelName}</option>
                      ))}
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#0f172a]">
                      <LuChevronDown size={14} strokeWidth={2} />
                    </div>
                  </div>
                  {errors.estabDept && <span className="text-[10px] text-red-500 font-semibold">{errors.estabDept}</span>}
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-[800] text-[#0f172a]">Establishment Number <span className="text-red-500 ml-1">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="Enter establishment number"
                    value={formData.estabNo}
                    onChange={handleEstNumberChange}
                    autoComplete="one-time-code"
                    className={`h-9 px-3 bg-white border rounded text-[13px] text-[#0f172a] outline-none placeholder-[#cbd5e1] focus:ring-2 focus:ring-[#c5a04d]/5 transition-all ${errors.estabNo ? 'border-red-500' : 'border-[#cbd5e1] focus:border-[#c5a04d]'}`}
                  />
                  {errors.estabNo && <span className="text-[10px] text-red-500 font-semibold">{errors.estabNo}</span>}
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-[12px] font-[800] text-[#0f172a]">Establishment Name <span className="text-red-500 ml-1">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="Registered partner name"
                    value={formData.estabName}
                    onChange={handleEstNameChange}
                    autoComplete="nope"
                    className={`h-9 px-3 bg-white border rounded text-[13px] text-[#0f172a] outline-none placeholder-[#cbd5e1] focus:ring-2 focus:ring-[#c5a04d]/5 transition-all ${errors.estabName ? 'border-red-500' : 'border-[#cbd5e1] focus:border-[#c5a04d]'}`}
                  />
                  {errors.estabName && <span className="text-[10px] text-red-500 font-semibold">{errors.estabName}</span>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-[800] text-[#0f172a]">Email <span className="text-red-500 ml-1">*</span></label>
                  <input
                    type="email"
                    required
                    placeholder="partner@company.ae"
                    value={formData.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    autoComplete="one-time-code"
                    className={`h-9 px-3 bg-white border rounded text-[13px] text-[#0f172a] outline-none placeholder-[#cbd5e1] focus:ring-2 focus:ring-[#c5a04d]/5 transition-all ${errors.email ? 'border-red-500' : 'border-[#cbd5e1] focus:border-[#c5a04d]'}`}
                  />
                  {errors.email && <span className="text-[10px] text-red-500 font-semibold">{errors.email}</span>}
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-[800] text-[#0f172a]">Telephone Number</label>
                  <input
                    type="text"
                    placeholder="8 digits number"
                    value={formData.telephone}
                    onChange={(e) => handleFieldChange('telephone', e.target.value)}
                    autoComplete="one-time-code"
                    className={`h-9 px-3 bg-white border rounded text-[13px] text-[#0f172a] outline-none placeholder-[#cbd5e1] focus:ring-2 focus:ring-[#c5a04d]/5 transition-all ${errors.telephone ? 'border-red-500' : 'border-[#cbd5e1] focus:border-[#c5a04d]'}`}
                  />
                  {errors.telephone && <span className="text-[10px] text-red-500 font-semibold">{errors.telephone}</span>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-[800] text-[#0f172a]">Mobile Number <span className="text-red-500 ml-1">*</span></label>
                  <div className={`flex items-center h-9 border rounded bg-white transition-all overflow-hidden ${errors.mobile || mobileError ? 'border-red-500' : 'border-[#cbd5e1] focus-within:border-[#c5a04d] focus-within:ring-2 focus-within:ring-[#c5a04d]/5'}`}>
                    <span className="px-3 text-[13px] text-[#64748b] bg-[#f8fafc] border-r border-[#cbd5e1] h-full flex items-center font-medium select-none">+971</span>
                    <input
                      type="tel"
                      required
                      minLength={9}
                      maxLength={9}
                      pattern="\d{9}"
                      title="Mobile number must be exactly 9 digits"
                      placeholder="XXX XXX XXXX"
                      value={formData.mobile}
                      onChange={handleMobileNumberChange}
                      onBlur={handleMobileBlur}
                      autoComplete="one-time-code"
                      className="flex-1 h-full px-3 text-[13px] text-[#0f172a] outline-none bg-transparent"
                    />
                  </div>
                  {errors.mobile && <span className="text-[10px] text-red-500 font-semibold mt-0.5">{errors.mobile}</span>}
                  {mobileError && <span className="text-[10px] text-red-500 font-semibold mt-0.5">{mobileError}</span>}
                </div>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
};

export default TechnicalPartnerForm;
