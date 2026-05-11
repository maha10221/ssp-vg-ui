import React, { useState, useEffect } from 'react';
import { LuChevronDown } from 'react-icons/lu';
import { fetchCategories, fetchBranchValidations } from '../../../services/api';

const CompanyDetailsForm = ({ formData, setFormData }) => {
  const [categories, setCategories] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileError, setMobileError] = useState('');
  const [errors, setErrors] = useState({});
  const [showErrors, setShowErrors] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catData, branchData] = await Promise.all([
          fetchCategories(),
          fetchBranchValidations()
        ]);
        if (catData.success) setCategories(catData.result);
        if (branchData.success) setBranches(branchData.result);
      } catch (error) {
        // Error handled in service
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const selectedBranch = branches.find(b => b.id === Number(formData.branchId));

  const handleEmiratesIdChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');

    // Limit to 15 digits
    if (value.length > 15) value = value.substring(0, 15);
    setFormData(prev => ({ ...prev, emiratesId: value }));

    if (value.length >= 6 && value.length <= 15) {
      setErrors(prev => ({ ...prev, emiratesId: '' }));
    }
  };

  const handleEstablishmentNumberChange = (e) => {
    let value = e.target.value;

    if (selectedBranch) {
      const prefix = selectedBranch.prefix || '';
      const isNumeric = selectedBranch.validationType === 'NUMERIC';

      if (prefix) {
        // Ensure it always starts with prefix
        if (!value.toUpperCase().startsWith(prefix.toUpperCase())) {
          // If they deleted part of the prefix or typed over it, restore it
          const suffix = value.substring(Math.min(value.length, prefix.length)).replace(isNumeric ? /\D/g : /[^a-zA-Z0-9]/g, '');
          value = prefix + suffix;
        } else {
          // Keep prefix and clean suffix
          const suffix = value.substring(prefix.length).replace(isNumeric ? /\D/g : /[^a-zA-Z0-9]/g, '');
          value = prefix + suffix;
        }
      } else {
        value = isNumeric ? value.replace(/\D/g, '') : value.replace(/[^a-zA-Z0-9]/g, '');
      }

      value = value.substring(0, selectedBranch.maxLength);
    } else {
      value = value.replace(/[^a-zA-Z0-9]/g, '').substring(0, 15);
    }

    setFormData(prev => ({ ...prev, establishmentNumber: value }));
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
    setFormData(prev => ({ ...prev, mobileNumber: value }));
  };

  const handleMobileBlur = () => {
    if (formData.mobileNumber.length > 0 && formData.mobileNumber.length < 9) {
      setMobileError('Must be exactly 9 digits');
    }
  };

  const handlePoBoxChange = (e) => {
    // Max 5 numbers only, block alphabets and symbols
    const value = e.target.value.replace(/\D/g, '').substring(0, 5);
    setFormData(prev => ({ ...prev, poBox: value }));
  };

  // Check for validation errors when formData changes if we are showing errors
  useEffect(() => {
    if (showErrors) {
      validateForm();
    }
  }, [formData]);

  const validateForm = () => {
    const newErrors = {};

    // Establishment Name En
    if (!formData.nameEn) {
      newErrors.nameEn = 'Establishment Name (English) is required';
    } else if (formData.nameEn.length < 2 || formData.nameEn.length > 100) {
      newErrors.nameEn = 'Min 2 and Max 100 characters';
    }

    // Establishment Name Ar
    if (!formData.nameAr) {
      newErrors.nameAr = 'Establishment Name (Arabic) is required';
    } else if (formData.nameAr.length < 2 || formData.nameAr.length > 100) {
      newErrors.nameAr = 'Min 2 and Max 100 characters';
    }

    if (!formData.department) newErrors.department = 'Department is required';
    if (!formData.branchId) newErrors.branchId = 'Establishment Module is required';

    // Establishment Number
    if (!formData.establishmentNumber) {
      newErrors.establishmentNumber = 'Establishment Number is required';
    } else if (selectedBranch) {
      const { minLength, maxLength, regexPattern, branchName, prefix } = selectedBranch;

      if (formData.establishmentNumber.length < minLength || formData.establishmentNumber.length > maxLength) {
        newErrors.establishmentNumber = `${branchName} requires ${minLength}-${maxLength} characters`;
      } else if (regexPattern && !new RegExp(regexPattern).test(formData.establishmentNumber)) {
        newErrors.establishmentNumber = `Invalid format for ${branchName}`;
      } else if (prefix && !formData.establishmentNumber.toUpperCase().startsWith(prefix.toUpperCase())) {
        newErrors.establishmentNumber = `Must start with prefix ${prefix}`;
      }
    } else if (formData.establishmentNumber.length < 2 || formData.establishmentNumber.length > 15) {
      newErrors.establishmentNumber = 'Min 2 and Max 15 characters';
    }

    // Website
    if (formData.website) {
      if (formData.website.length < 10 || formData.website.length > 200) {
        newErrors.website = 'Min 10 and Max 200 characters';
      } else if (!/^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/.test(formData.website)) {
        newErrors.website = 'Invalid website format';
      }
    }

    // PO Box
    if (formData.poBox) {
      if (formData.poBox.length < 2 || formData.poBox.length > 5) {
        newErrors.poBox = 'Min 2 and Max 5 digits';
      }
    }

    if (!formData.address) {
      newErrors.address = 'Address is required';
    } else if (formData.address.length < 2 || formData.address.length > 100) {
      newErrors.address = 'Min 2 and Max 100 characters';
    }

    // Authorized Signatory
    if (!formData.signatory) {
      newErrors.signatory = 'Authorized Signatory is required';
    } else if (formData.signatory.length < 2 || formData.signatory.length > 100) {
      newErrors.signatory = 'Min 2 and Max 100 characters';
    }

    // Position
    if (!formData.position) {
      newErrors.position = 'Position is required';
    } else if (formData.position.length < 2 || formData.position.length > 100) {
      newErrors.position = 'Min 2 and Max 100 characters';
    }

    // Emirates ID
    if (!formData.emiratesId) {
      newErrors.emiratesId = 'Emirates ID is required';
    } else if (formData.emiratesId.length < 6 || formData.emiratesId.length > 15) {
      newErrors.emiratesId = 'Emirates ID must be between 6 and 15 digits';
    }

    // Mobile Number
    if (!formData.mobileNumber) {
      newErrors.mobileNumber = 'Mobile Number is required';
    } else if (formData.mobileNumber.length < 9) {
      newErrors.mobileNumber = 'Mobile Number must be 9 digits';
    } else if (!formData.mobileNumber.startsWith('5')) {
      newErrors.mobileNumber = 'Enter correct mobile number';
    }

    // Email
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Expose validation to parent via form ID check or similar
  useEffect(() => {
    const formElement = document.getElementById('company-details-form');
    if (formElement) {
      formElement.validateForm = () => {
        setShowErrors(true);
        return validateForm();
      };
    }
  }, [formData]);

  const handleChange = (e) => {
    let { name, value } = e.target;
    if (name === 'nameEn' || name === 'signatory' || name === 'position') {
      value = value.replace(/[^a-zA-Z0-9 ]/g, '');
      value = value.substring(0, 100);
    } else if (name === 'nameAr') {
      value = value.replace(/[^\u0600-\u06FFa-zA-Z0-9 ]/g, '').substring(0, 100);
    } else if (name === 'address') {
      value = value.substring(0, 100);
    } else if (name === 'website') {
      value = value.substring(0, 200);
    } else if (name === 'branchId') {
      const branch = branches.find(b => b.id === Number(value));
      setFormData(prev => ({
        ...prev,
        branchId: value,
        establishmentNumber: branch && branch.prefix ? branch.prefix : prev.establishmentNumber
      }));
      return;
    }
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-1 duration-400">
      <div className="mb-6">
        <h1 className="m-0 mb-1 text-[26px] font-[800] text-[#0f172a] tracking-tight leading-tight">Company details</h1>
        <p className="m-0 text-[13px] text-[#64748b] leading-relaxed max-w-[620px] font-medium">
          Enter your establishment information as it appears on your trade license. Operations typically completes review within 2 — 3 business days.
        </p>
      </div>

      <form id="company-details-form" className="bg-white rounded-lg p-6 border border-[#e2e8f0] shadow-[0_1px_2px_0_rgba(0,0,0,0.03)]" autoComplete="nope">
        {/* SECTION 1 */}
        <section className="flex flex-col gap-4">
          <h3 className="m-0 text-[11px] font-[700] text-[#64748b] tracking-[0.15em] uppercase font-mono">
            ESTABLISHMENT INFORMATION
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-[800] text-[#0f172a]">Establishment Name (English) <span className="text-red-500">*</span></label>
              <input type="text" name="nameEn" value={formData.nameEn} onChange={handleChange} required autoComplete="nope" className={`h-9 px-3 border rounded text-[13px] text-[#0f172a] outline-none bg-white transition-all focus:ring-2 focus:ring-[#c5a04d]/5 ${errors.nameEn ? 'border-red-500' : 'border-[#cbd5e1] focus:border-[#c5a04d]'}`} />
              {errors.nameEn && <span className="text-[10px] text-red-500 font-semibold">{errors.nameEn}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-[800] text-[#0f172a]">Establishment Name (Arabic) <span className="text-red-500">*</span></label>
              <input type="text" name="nameAr" value={formData.nameAr} onChange={handleChange} required autoComplete="nope" className={`h-9 px-3 border rounded text-[13px] text-[#0f172a] outline-none bg-[#f8fafc] text-right focus:ring-2 focus:ring-[#c5a04d]/5 ${errors.nameAr ? 'border-red-500' : 'border-[#cbd5e1] focus:border-[#c5a04d]'}`} dir="rtl" />
              {errors.nameAr && <span className="text-[10px] text-red-500 font-semibold text-right">{errors.nameAr}</span>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-[800] text-[#0f172a]">Establishment Department <span className="text-red-500">*</span></label>
              <div className="relative">
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  required
                  className={`w-full h-9 px-3 border rounded text-[13px] text-[#0f172a] outline-none bg-white transition-all focus:ring-2 focus:ring-[#c5a04d]/5 appearance-none cursor-pointer ${errors.department ? 'border-red-500' : 'border-[#cbd5e1] focus:border-[#c5a04d]'}`}
                  disabled={loading}
                >
                  <option value="" disabled>{loading ? 'Loading...' : 'Select department...'}</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.categoryName}>
                      {cat.labelName}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <LuChevronDown size={10} strokeWidth={3} />
                </div>
              </div>
              {errors.department && <span className="text-[10px] text-red-500 font-semibold">{errors.department}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-[800] text-[#0f172a]">Establishment Branch <span className="text-red-500">*</span></label>
              <div className="relative">
                <select
                  name="branchId"
                  value={formData.branchId}
                  onChange={handleChange}
                  required
                  className={`w-full h-9 px-3 border rounded text-[13px] text-[#0f172a] outline-none bg-white transition-all focus:ring-2 focus:ring-[#c5a04d]/5 appearance-none cursor-pointer ${errors.branchId ? 'border-red-500' : 'border-[#cbd5e1] focus:border-[#c5a04d]'}`}
                  disabled={loading}
                >
                  <option value="" disabled>{loading ? 'Loading...' : 'Select module...'}</option>
                  {branches.map((br) => (
                    <option key={br.id} value={br.id}>
                      {br.branchName}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <LuChevronDown size={10} strokeWidth={3} />
                </div>
              </div>
              {errors.branchId && <span className="text-[10px] text-red-500 font-semibold">{errors.branchId}</span>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-[800] text-[#0f172a]">Establishment Number <span className="text-red-500">*</span></label>
              <div className="flex flex-col gap-1">
                <div className="relative flex items-center">
                  <input
                    type="text"
                    required
                    placeholder={selectedBranch ? (selectedBranch.prefix ? `${selectedBranch.prefix}XXXXXXXX` : 'XXXXXXXX') : "Establishment Number"}
                    value={formData.establishmentNumber}
                    onChange={handleEstablishmentNumberChange}
                    autoComplete="one-time-code"
                    className={`w-full h-9 px-3 border rounded text-[13px] text-[#0f172a] outline-none bg-white transition-all placeholder-[#94a3b8] focus:ring-2 focus:ring-[#c5a04d]/5 ${errors.establishmentNumber ? 'border-red-500' : 'border-[#cbd5e1] focus:border-[#c5a04d]'}`}
                  />
                  {selectedBranch && selectedBranch.prefix && !formData.establishmentNumber.toUpperCase().startsWith(selectedBranch.prefix.toUpperCase()) && (
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, establishmentNumber: selectedBranch.prefix + (prev.establishmentNumber.length >= selectedBranch.prefix.length ? prev.establishmentNumber.substring(selectedBranch.prefix.length) : prev.establishmentNumber) }))}
                      className="absolute right-2 text-[9px] bg-[#c5a04d]/10 text-[#c5a04d] px-1.5 py-0.5 rounded font-bold hover:bg-[#c5a04d]/20 transition-colors"
                    >
                      Fix Prefix
                    </button>
                  )}
                </div>
                <span className="text-[10px] text-[#94a3b8] font-semibold leading-tight">
                  {selectedBranch
                    ? `${selectedBranch.branchName} validation: ${selectedBranch.minLength}-${selectedBranch.maxLength} ${selectedBranch.validationType.toLowerCase()} characters`
                    : 'Issued by the Federal Authority for Identity and Citizenship'}
                </span>
              </div>
              {errors.establishmentNumber && <span className="text-[10px] text-red-500 font-semibold">{errors.establishmentNumber}</span>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-[800] text-[#0f172a]">Website</label>
              <input type="url" name="website" value={formData.website} onChange={handleChange} placeholder="https://" autoComplete="nope" className={`h-9 px-3 border rounded text-[13px] text-[#0f172a] outline-none bg-white transition-all placeholder-[#cbd5e1] focus:ring-2 focus:ring-[#c5a04d]/5 ${errors.website ? 'border-red-500' : 'border-[#cbd5e1] focus:border-[#c5a04d]'}`} />
              {errors.website && <span className="text-[10px] text-red-500 font-semibold">{errors.website}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-[800] text-[#0f172a]">PO Box</label>
              <input type="text" name="poBox" value={formData.poBox} onChange={handlePoBoxChange} autoComplete="nope" className={`h-9 px-3 border rounded text-[13px] text-[#0f172a] outline-none bg-white transition-all focus:ring-2 focus:ring-[#c5a04d]/5 ${errors.poBox ? 'border-red-500' : 'border-[#cbd5e1] focus:border-[#c5a04d]'}`} />
              {errors.poBox && <span className="text-[10px] text-red-500 font-semibold">{errors.poBox}</span>}
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label className="text-[12px] font-[800] text-[#0f172a]">Address <span className="text-red-500">*</span></label>
              <input type="text" name="address" value={formData.address} onChange={handleChange} required placeholder="Street, building, area, emirate" autoComplete="nope" className={`h-9 px-3 border rounded text-[13px] text-[#0f172a] outline-none bg-white transition-all placeholder-[#cbd5e1] focus:ring-2 focus:ring-[#c5a04d]/5 ${errors.address ? 'border-red-500' : 'border-[#cbd5e1] focus:border-[#c5a04d]'}`} />
              {errors.address && <span className="text-[10px] text-red-500 font-semibold">{errors.address}</span>}
            </div>
          </div>
        </section>

        {/* DIVIDER */}
        <div className="h-px bg-[#f1f5f9] my-8 w-full" />

        {/* SECTION 2 */}
        <section className="flex flex-col gap-4">
          <h3 className="m-0 text-[11px] font-[800] text-[#64748b] tracking-[0.15em] uppercase font-mono">
            AUTHORIZED SIGNATORY
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-[800] text-[#0f172a]">Authorized Signatory Name <span className="text-red-500">*</span></label>
              <input type="text" name="signatory" value={formData.signatory} onChange={handleChange} required placeholder="Full name as on Emirates ID" autoComplete="nope" className={`h-9 px-3 border rounded text-[13px] text-[#0f172a] outline-none bg-white transition-all placeholder-[#cbd5e1] focus:ring-2 focus:ring-[#c5a04d]/5 ${errors.signatory ? 'border-red-500' : 'border-[#cbd5e1] focus:border-[#c5a04d]'}`} />
              {errors.signatory && <span className="text-[10px] text-red-500 font-semibold">{errors.signatory}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-[800] text-[#0f172a]">Emirates ID of Authorized Signatory <span className="text-red-500">*</span></label>
              <input
                type="text"
                required
                placeholder="784-YYYY-NNNNNNN-N"
                value={formData.emiratesId}
                onChange={handleEmiratesIdChange}
                autoComplete="one-time-code"
                className={`h-9 px-3 border rounded text-[13px] text-[#0f172a] outline-none bg-white transition-all placeholder-[#cbd5e1] focus:ring-2 focus:ring-[#c5a04d]/5 ${errors.emiratesId ? 'border-red-500' : 'border-[#cbd5e1] focus:border-[#c5a04d]'}`}
              />
              {errors.emiratesId && <span className="text-[10px] text-red-500 font-semibold">{errors.emiratesId}</span>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-[800] text-[#0f172a]">Position and Department <span className="text-red-500">*</span></label>
              <input type="text" name="position" value={formData.position} onChange={handleChange} required placeholder="e.g. CFO — Finance" autoComplete="nope" className={`h-9 px-3 border rounded text-[13px] text-[#0f172a] outline-none bg-white transition-all placeholder-[#cbd5e1] focus:ring-2 focus:ring-[#c5a04d]/5 ${errors.position ? 'border-red-500' : 'border-[#cbd5e1] focus:border-[#c5a04d]'}`} />
              {errors.position && <span className="text-[10px] text-red-500 font-semibold">{errors.position}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-[800] text-[#0f172a]">Mobile Number <span className="text-red-500">*</span></label>
              <div className={`flex items-center h-9 border rounded bg-white transition-all overflow-hidden ${errors.mobileNumber || mobileError ? 'border-red-500' : 'border-[#cbd5e1] focus-within:border-[#c5a04d] focus-within:ring-2 focus-within:ring-[#c5a04d]/5'}`}>
                <span className="px-3 text-[13px] text-[#64748b] bg-[#f8fafc] border-r border-[#cbd5e1] h-full flex items-center font-medium select-none">+971</span>
                <input
                  type="tel"
                  required
                  maxLength={9}
                  pattern="\d{9}"
                  value={formData.mobileNumber}
                  onChange={handleMobileNumberChange}
                  onBlur={handleMobileBlur}
                  autoComplete="one-time-code"
                  className="flex-1 h-full px-3 text-[13px] text-[#0f172a] outline-none bg-transparent"
                />
              </div>
              {errors.mobileNumber && <span className="text-[10px] text-red-500 font-semibold mt-0.5">{errors.mobileNumber}</span>}
              {mobileError && <span className="text-[10px] text-[#e13a3a] font-semibold mt-0.5">{mobileError}</span>}
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label className="text-[12px] font-[800] text-[#0f172a]">Email <span className="text-red-500">*</span></label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="name@company.ae" autoComplete="one-time-code" className={`h-9 px-3 border rounded text-[13px] text-[#0f172a] outline-none bg-white transition-all placeholder-[#cbd5e1] focus:ring-2 focus:ring-[#c5a04d]/5 ${errors.email ? 'border-red-500' : 'border-[#cbd5e1] focus:border-[#c5a04d]'}`} />
              {errors.email && <span className="text-[10px] text-red-500 font-semibold">{errors.email}</span>}
            </div>
          </div>
        </section>
      </form>
    </div>
  );
};

export default CompanyDetailsForm;
