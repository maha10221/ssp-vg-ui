import React, { useState } from 'react';
import { LuTruck, LuCheck } from 'react-icons/lu';
import { saveRegistration } from '../../../services/api';
import Swal from 'sweetalert2';

const ReviewSubmit = ({
  services,
  selectedServices,
  quantity,
  companyDetails,
  technicalPartner,
  technicalPartnerDetails,
  uploadedDocuments,
  kycSelfie,
  hardwareDetails
}) => {
  const [isSameAddress, setIsSameAddress] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Local state for delivery address when not "same as company"
  const [deliveryData, setDeliveryData] = useState({
    receipientName: '',
    contactNo: '',
    emiratesNum: '',
    city: '',
    area: '',
    street: '',
    building: '',
    poBox: '',
    deliveryNotes: ''
  });
  const [errors, setErrors] = useState({});

  const handleDeliveryChange = (field, value) => {
    setDeliveryData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const selectedServiceList = services.filter(s => selectedServices.includes(s.id));

  const validateDelivery = () => {
    if (isSameAddress) return true;
    const newErrors = {};
    const minMaxRegex = /^.{2,100}$/;
    const phoneRegex = /^5\d{8}$/;
    const eidRegex = /^\d{6,15}$/;

    if (!minMaxRegex.test(deliveryData.receipientName)) {
      newErrors.receipientName = "Recipient name must be 2-100 characters";
    }
    if (!phoneRegex.test(deliveryData.contactNo)) {
      newErrors.contactNo = "Enter correct mobile number";
    }
    if (!eidRegex.test(deliveryData.emiratesNum)) {
      newErrors.emiratesNum = "Recipient Emirates ID must be 6 to 15 digits";
    }
    if (!deliveryData.city) {
      newErrors.city = "Select an Emirate";
    }
    if (!minMaxRegex.test(deliveryData.street)) {
      newErrors.street = "Street must be 2-100 characters";
    }
    if (!minMaxRegex.test(deliveryData.building)) {
      newErrors.building = "Building must be 2-100 characters";
    }
    if (deliveryData.poBox && !/^\d{1,5}$/.test(deliveryData.poBox)) {
      newErrors.poBox = "P.O. Box must be maximum 5 digits";
    }
    if (deliveryData.deliveryNotes && !/^.{2,100}$/.test(deliveryData.deliveryNotes)) {
      newErrors.deliveryNotes = "Delivery notes must be between 2 and 100 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateDelivery()) {
      Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        text: 'Please fill all mandatory delivery fields correctly.',
        confirmButtonColor: '#0f172a'
      });
      return;
    }
    setIsSubmitting(true);
    try {
      const mappedServices = services
        .filter(s => selectedServices.includes(s.id))
        .map(s => ({
          serviceId: s.id.toString(),
          serviceName: s.title,
          serviceCode: s.tag
        }));

      const hardwareDevices = hardwareDetails ? [{
        deviceId: hardwareDetails.id?.toString() || "1",
        noOfUnits: quantity,
        pricePerUnits: hardwareDetails.pricePerUnit || 0
      }] : [];

      const registrationData = {
        estabName: companyDetails.nameEn,
        estabArabicName: companyDetails.nameAr,
        estabDept: companyDetails.department,
        estabNo: companyDetails.establishmentNumber.replace(/-/g, ''),
        website: companyDetails.website,
        poBox: companyDetails.poBox,
        address: companyDetails.address,
        technicalPartner: technicalPartner,
        estabDeliveryAddressSameAsCompany: isSameAddress,
        authorizedSignatory: {
          authorizedSignatoryName: companyDetails.signatory,
          authorizedSignatoryEmiratesId: companyDetails.emiratesId.replace(/-/g, ''),
          authorizedSignatoryPosition: companyDetails.position,
          authorizedSignatoryMobileNo: `0${companyDetails.mobileNumber}`,
          authorizedSignatoryEmail: companyDetails.email,
          authorizedSignatorySelfie: kycSelfie ? kycSelfie.split(',')[1] : null
        },
        services: mappedServices,
        hardwareDevices: hardwareDevices,
        technicalPartnerDetails: technicalPartner ? {
          tpEstabDept: technicalPartnerDetails.estabDept,
          tpEstabNo: technicalPartnerDetails.estabNo.replace(/-/g, ''),
          tpEstabName: technicalPartnerDetails.estabName,
          tpEstabEmail: technicalPartnerDetails.email,
          tpEstabMobNo: technicalPartnerDetails.mobile.startsWith('0') ? technicalPartnerDetails.mobile : `0${technicalPartnerDetails.mobile}`,
          tpEstabCompNo: technicalPartnerDetails.telephone
        } : null,
        deliveryAddress: isSameAddress ? null : {
          ...deliveryData,
          contactNo: `0${deliveryData.contactNo}`
        }
      };

      console.log("Final Registration Data to Submit:", registrationData);
      const response = await saveRegistration(registrationData, uploadedDocuments);

      if (response.success) {
        Swal.fire({
          icon: 'success',
          title: response.title || 'Registration Submitted',
          text: response.message,
          confirmButtonColor: '#0d6e5e'
        }).then(() => {
          // window.location.href = '/';
          window.location.href = `${import.meta.env.BASE_URL.replace(/\/?$/, '/')}`;
        });
      } else {
        throw {
          message: response.message,
          title: response.title
        };
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: error.title || 'Submission Error',
        text: error.message,
        confirmButtonColor: '#0f2a22'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-500 pb-12">
      <div>
        <h2 className="m-0 mb-3 text-2xl font-semibold text-slate-900">Review & submit</h2>
        <p className="m-0 text-sm text-slate-500 leading-relaxed max-w-[650px]">
          Confirm the details below and submit your registration to operations for review.
        </p>
      </div>

      {quantity > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-[#eff6ff] text-[#2563eb] rounded-lg flex items-center justify-center shrink-0">
                <LuTruck size={20} strokeWidth={2} />
              </div>
              <div>
                <h4 className="m-0 mb-0.5 text-[15px] font-semibold text-slate-900">Delivery Address</h4>
                <p className="m-0 text-[13px] text-[#7b879a] font-medium">Where your {quantity} devices will ship.</p>
              </div>
            </div>
            <button
              onClick={() => setIsSameAddress(!isSameAddress)}
              className="flex items-center gap-2.5 group cursor-pointer outline-none bg-transparent border-none"
            >
              <div className={`w-[22px] h-[22px] rounded border-2 flex items-center justify-center transition-all ${isSameAddress ? 'bg-[#c5a04d] border-[#c5a04d] text-white' : 'bg-white border-slate-300'}`}>
                {isSameAddress && <LuCheck size={14} strokeWidth={3} />}
              </div>
              <span className="text-[13px] font-semibold text-slate-700">Same as company address</span>
            </button>
          </div>

          {!isSameAddress && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-slate-700">Recipient name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={deliveryData.receipientName}
                  onChange={(e) => handleDeliveryChange('receipientName', e.target.value)}
                  className={`h-10 px-4 border rounded-lg text-[14px] outline-none ${errors.receipientName ? 'border-red-500' : 'border-slate-200 focus:border-[#c5a04d]'}`}
                />
                {errors.receipientName && <span className="text-[10px] text-red-500 font-bold">{errors.receipientName}</span>}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-slate-700">Contact phone <span className="text-red-500">*</span></label>
                <div className={`flex items-center h-10 border rounded-lg overflow-hidden ${errors.contactNo ? 'border-red-500' : 'border-slate-200 focus-within:border-[#c5a04d]'}`}>
                  <span className="px-3 text-[14px] text-[#64748b] bg-[#f8fafc] border-r border-slate-200 h-full flex items-center font-medium">+971</span>
                  <input
                    type="tel"
                    maxLength="9"
                    value={deliveryData.contactNo}
                    onChange={(e) => handleDeliveryChange('contactNo', e.target.value.replace(/\D/g, '').slice(0, 9))}
                    className="flex-1 h-full px-3 text-[14px] outline-none bg-transparent"
                  />
                </div>
                {errors.contactNo && <span className="text-[10px] text-red-500 font-bold">{errors.contactNo}</span>}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-slate-700">Recipient Emirates ID <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  maxLength="15"
                  value={deliveryData.emiratesNum}
                  onChange={(e) => handleDeliveryChange('emiratesNum', e.target.value.replace(/\D/g, '').slice(0, 15))}
                  className={`h-10 px-4 border rounded-lg text-[14px] outline-none ${errors.emiratesNum ? 'border-red-500' : 'border-slate-200 focus:border-[#c5a04d]'}`}
                />
                {errors.emiratesNum && <span className="text-[10px] text-red-500 font-bold">{errors.emiratesNum}</span>}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-slate-700">Emirate <span className="text-red-500">*</span></label>
                <select
                  value={deliveryData.city}
                  onChange={(e) => handleDeliveryChange('city', e.target.value)}
                  className={`h-10 px-4 border rounded-lg text-[14px] outline-none cursor-pointer ${errors.city ? 'border-red-500' : 'border-slate-200 focus:border-[#c5a04d]'}`}
                >
                  <option value="">Select Emirate...</option>
                  <option value="Dubai">Dubai</option>
                  <option value="Abu Dhabi">Abu Dhabi</option>
                  <option value="Sharjah">Sharjah</option>
                  <option value="Ajman">Ajman</option>
                  <option value="Umm Al Quwain">Umm Al Quwain</option>
                  <option value="Ras Al Khaimah">Ras Al Khaimah</option>
                  <option value="Fujairah">Fujairah</option>
                </select>
                {errors.city && <span className="text-[10px] text-red-500 font-bold">{errors.city}</span>}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-slate-700">Street <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={deliveryData.street}
                  onChange={(e) => handleDeliveryChange('street', e.target.value)}
                  className={`h-10 px-4 border rounded-lg text-[14px] outline-none ${errors.street ? 'border-red-500' : 'border-slate-200 focus:border-[#c5a04d]'}`}
                />
                {errors.street && <span className="text-[10px] text-red-500 font-bold">{errors.street}</span>}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-slate-700">Building <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={deliveryData.building}
                  onChange={(e) => handleDeliveryChange('building', e.target.value)}
                  className={`h-10 px-4 border rounded-lg text-[14px] outline-none ${errors.building ? 'border-red-500' : 'border-slate-200 focus:border-[#c5a04d]'}`}
                />
                {errors.building && <span className="text-[10px] text-red-500 font-bold">{errors.building}</span>}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-slate-700">P.O. Box</label>
                <input
                  type="text"
                  maxLength="5"
                  placeholder="Optional"
                  value={deliveryData.poBox}
                  onChange={(e) => handleDeliveryChange('poBox', e.target.value.replace(/\D/g, '').slice(0, 5))}
                  className={`h-10 px-4 border rounded-lg text-[14px] outline-none ${errors.poBox ? 'border-red-500' : 'border-slate-200 focus:border-[#c5a04d]'}`}
                />
                {errors.poBox && <span className="text-[10px] text-red-500 font-bold">{errors.poBox}</span>}
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label className="text-[13px] font-semibold text-slate-700">Delivery Notes</label>
                <textarea
                  rows="2"
                  placeholder="Optional: Landmarks, gate codes, or delivery instructions (2-100 characters)"
                  value={deliveryData.deliveryNotes}
                  onChange={(e) => handleDeliveryChange('deliveryNotes', e.target.value)}
                  className={`p-3 border rounded-lg text-[14px] outline-none resize-none transition-all ${errors.deliveryNotes ? 'border-red-500' : 'border-slate-200 focus:border-[#c5a04d]'}`}
                ></textarea>
                {errors.deliveryNotes && <span className="text-[10px] text-red-500 font-bold">{errors.deliveryNotes}</span>}
              </div>
            </div>
          )}

          {isSameAddress && (
            <div className="bg-[#f8fafc] p-6 rounded-lg border border-slate-100">
              <span className="block text-[11px] font-bold text-[#2563eb] uppercase tracking-widest mb-3 font-mono">SHIPPING TO</span>
              <div className="text-[15px] font-bold text-slate-900 mb-1">{companyDetails.nameEn}</div>
              <p className="m-0 text-[13px] text-[#7b879a] font-medium leading-relaxed">
                {companyDetails.address}
                {companyDetails.poBox && <span className="block mt-1">P.O. Box: {companyDetails.poBox}</span>}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Summary Section */}
      <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
        <h3 className="m-0 mb-6 text-base font-semibold text-slate-900 underline underline-offset-8 decoration-slate-200">Summary</h3>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center text-[14px] gap-1 sm:gap-4">
            <span className="text-[#7b879a] font-medium">Track</span>
            <span className="text-slate-900 font-bold sm:font-semibold">Standard Registration</span>
          </div>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center text-[14px] gap-1 sm:gap-4">
            <span className="text-[#7b879a] font-medium">Establishment</span>
            <span className="text-slate-900 font-bold sm:font-semibold">{companyDetails.nameEn || '—'}</span>
          </div>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center text-[14px] gap-1 sm:gap-4">
            <span className="text-[#7b879a] font-medium">Establishment Number</span>
            <span className="text-slate-900 font-bold sm:font-semibold">{companyDetails.establishmentNumber || '—'}</span>
          </div>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center text-[14px] gap-1 sm:gap-4">
            <span className="text-[#7b879a] font-medium">Department</span>
            <span className="text-slate-900 font-bold sm:font-semibold">{companyDetails.department || '—'}</span>
          </div>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center text-[14px] gap-1 sm:gap-4">
            <span className="text-[#7b879a] font-medium">Signatory</span>
            <span className="text-slate-900 font-bold sm:font-semibold">{companyDetails.signatory || '—'}</span>
          </div>
          <div className="flex flex-col sm:flex-row justify-between items-start text-[14px] gap-2 sm:gap-4">
            <span className="text-[#7b879a] font-medium pt-0 sm:pt-1">Services</span>
            <div className="flex flex-wrap gap-2 justify-start sm:justify-end max-w-full sm:max-w-[70%]">
              {selectedServiceList.length > 0 ? (
                selectedServiceList.map(s => (
                  <span key={s.id} className="bg-slate-50 text-slate-700 px-3 py-1 rounded-full border border-slate-200 text-[11px] font-bold uppercase tracking-tight">
                    {s.title}
                  </span>
                ))
              ) : (
                <span className="text-slate-900 font-bold sm:font-semibold">—</span>
              )}
            </div>
          </div>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center text-[14px] gap-1 sm:gap-4">
            <span className="text-[#7b879a] font-medium">Hardware Devices</span>
            <span className="text-slate-900 font-bold sm:font-semibold">{quantity} devices</span>
          </div>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={isSubmitting}
        className={`w-full text-white border-none rounded-[6px] py-3.5 text-[15px] font-bold cursor-pointer transition-all duration-300 shadow-sm active:scale-[0.99] mt-6 flex items-center justify-center gap-3 ${isSubmitting ? 'bg-slate-400 cursor-not-allowed' : 'bg-[#0d6e5e] hover:bg-[#0a5a4d] hover:shadow-lg'}`}
      >
        {isSubmitting ? 'Submitting...' : 'Submit registration'}
      </button>
    </div>
  );
};

export default ReviewSubmit;
