import React, { useState, useEffect, useRef } from 'react';
import RegisterHeader from './components/RegisterHeader';
import RegisterSidebar from './components/RegisterSidebar';
import CompanyDetailsForm from './components/CompanyDetailsForm';
import ServicesSelection from './components/ServicesSelection';
import TechnicalPartnerForm from './components/TechnicalPartnerForm';
import DocumentUploadForm from './components/DocumentUploadForm';
import KYCVerification from './components/KYCVerification';
import ReviewSubmit from './components/ReviewSubmit';
import RegisterFooter from './components/RegisterFooter';
import { fetchRateCards, fetchHardwareDetails } from '../../services/api';
import Swal from 'sweetalert2';

const RegisterPage = () => {
  const [step, setStep] = useState(1);
  const [selectedServices, setSelectedServices] = useState([]);
  const [quantity, setQuantity] = useState(0);
  const [companyDetails, setCompanyDetails] = useState({
    nameEn: '', nameAr: '', department: '', establishmentNumber: '',
    website: '', poBox: '', address: '', signatory: '',
    emiratesId: '', position: '', mobileNumber: '', email: '', branchId: ''
  });
  const [serviceError, setServiceError] = useState(false);

  const [isVerified, setIsVerified] = useState(false);
  const [showKycError, setShowKycError] = useState(false);
  const [services, setServices] = useState([]);
  const [visibleServices, setVisibleServices] = useState([]);
  const [hardwareDetails, setHardwareDetails] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loadingServices, setLoadingServices] = useState(false);

  // New lifted states for final submission
  const [hasTechnicalPartner, setHasTechnicalPartner] = useState(false);
  const [technicalPartnerDetails, setTechnicalPartnerDetails] = useState({
    estabDept: '',
    estabNo: '',
    estabName: '',
    email: '',
    telephone: '',
    mobile: ''
  });
  const [uploadedDocuments, setUploadedDocuments] = useState({}); // Map of docId -> File object
  const [uploadedDocIds, setUploadedDocIds] = useState([]); // Array of successful upload IDs for UI
  const [kycSelfie, setKycSelfie] = useState(null);
  const mainContentRef = useRef(null);

  // Scroll main content to top when step changes
  useEffect(() => {
    if (mainContentRef.current) {
      mainContentRef.current.scrollTo(0, 0);
    }
  }, [step]);

  useEffect(() => {
    const loadHardware = async () => {
      try {
        const data = await fetchHardwareDetails();
        if (data && data.success) {
          setHardwareDetails(data.result);
        }
      } catch (err) {
        console.error("Hardware fetch failed:", err);
      }
    };
    loadHardware();
  }, []);

  useEffect(() => {
    const loadVisible = async () => {
      setLoadingServices(true);
      try {
        const data = await fetchRateCards(currentPage, 10);

        // Based on your console log, the data is in data.result.content
        if (data && data.success && data.result) {
          const content = data.result.content || [];

          const mapped = content.map(item => {
            const s = item.service || {};
            // Initials logic
            const initials = (s.serviceName || item.serviceName || '')
              .split(/\s+/)
              .slice(0, 4)
              .map(word => word[0])
              .join('')
              .toUpperCase() || 'N/A';

            return {
              id: s.id || item.id || s.serviceCode || Math.random().toString(),
              tag: s.serviceCode || item.serviceCode || 'N/A',
              title: s.serviceName || item.serviceName || 'Unnamed Service',
              desc: s.description || item.description || 'High-quality digital trust service.',
              basePrice: (s.basePrice !== undefined ? s.basePrice : (item.basePrice !== undefined ? item.basePrice : '0')).toString()
            };
          });

          setVisibleServices(mapped);
          setTotalPages(data.result.totalPages || 1);

          // Default select the first service if none selected
          if (selectedServices.length === 0 && mapped.length > 0) {
            setSelectedServices([mapped[0].id]);
          }

          setServices(prev => {
            const existingIds = new Set(prev.map(s => s.id));
            const newItems = mapped.filter(s => !existingIds.has(s.id));
            return [...prev, ...newItems];
          });
        }
      } catch (error) {
        console.error("Error loading services:", error);
      } finally {
        setLoadingServices(false);
      }
    };
    loadVisible();
  }, [currentPage]);

  const toggleService = (id) => {
    setSelectedServices(prev => {
      const newSelected = prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id];
      if (newSelected.length > 0) setServiceError(false);
      return newSelected;
    });
  };

  const handleContinue = () => {
    if (step === 1) {
      const form = document.getElementById('company-details-form');
      if (form) {
        // Use custom validation if available
        if (form.validateForm) {
          const isValid = form.validateForm();
          if (!isValid) return;
        } else if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
      }
    }
    if (step === 2 && selectedServices.length === 0) {
      setServiceError(true);
      return;
    }
    if (step === 3) {
      const form = document.getElementById('technical-partner-form');
      if (form && form.validateForm) {
        const isValid = form.validateForm();
        if (!isValid) return;
      }
    }
    if (step === 4) {
      const form = document.getElementById('document-upload-form');
      if (form && form.validateForm) {
        const isValid = form.validateForm();
        if (!isValid) return;
      }
    }
    if (step === 5 && !isVerified) {
      setShowKycError(true);
      Swal.fire({
        icon: 'warning',
        title: 'Verification is required',
        text: 'Please complete the identity verification successfully before proceeding.',
        confirmButtonColor: '#0f172a'
      });
      return;
    }
    setShowKycError(false);
    setStep(Math.min(6, step + 1));
  };

  return (
    <div className="font-sans bg-[#f8fafc] h-screen flex flex-col text-slate-900 overflow-hidden">
      <RegisterHeader step={step} />

      <div className="flex flex-1 flex-col lg:flex-row w-full max-w-[1100px] mx-auto px-6 gap-8 lg:gap-20 overflow-hidden">
        <div className="hidden lg:block w-[170px] pt-8 shrink-0">
          <RegisterSidebar
            currentStep={step}
            onStepClick={(newStep) => {
              if (newStep <= step) {
                setStep(newStep);
              }
            }}
          />
        </div>

        <main ref={mainContentRef} className="flex-1 w-full max-w-[780px] mx-auto lg:mx-0 overflow-y-auto pt-8 pb-20 scrollbar-hide">
          {step === 1 && <CompanyDetailsForm formData={companyDetails} setFormData={setCompanyDetails} />}
          {step === 2 && (
            <ServicesSelection
              services={visibleServices}
              selectedServices={selectedServices}
              toggleService={toggleService}
              quantity={quantity}
              setQuantity={setQuantity}
              serviceError={serviceError}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              loading={loadingServices}
              hardwareDetails={hardwareDetails}
            />
          )}
          {step === 3 && (
            <TechnicalPartnerForm
              hasPartner={hasTechnicalPartner}
              setHasPartner={setHasTechnicalPartner}
              formData={technicalPartnerDetails}
              setFormData={setTechnicalPartnerDetails}
            />
          )}
          {step === 4 && (
            <DocumentUploadForm
              uploadedDocIds={uploadedDocIds}
              setUploadedDocIds={setUploadedDocIds}
              setUploadedDocuments={setUploadedDocuments}
            />
          )}
          {step === 5 && (
            <KYCVerification
              emiratesId={companyDetails.emiratesId}
              selfieBase64={kycSelfie}
              setSelfieBase64={setKycSelfie}
              isVerified={isVerified}
              setIsVerified={setIsVerified}
              showKycError={showKycError}
            />
          )}
          {step === 6 && (
            <ReviewSubmit
              services={services}
              selectedServices={selectedServices}
              quantity={quantity}
              companyDetails={companyDetails}
              technicalPartner={hasTechnicalPartner}
              technicalPartnerDetails={technicalPartnerDetails}
              uploadedDocuments={uploadedDocuments}
              kycSelfie={kycSelfie}
              hardwareDetails={hardwareDetails}
            />
          )}

          <RegisterFooter
            step={step}
            onBack={() => setStep(Math.max(1, step - 1))}
            onContinue={handleContinue}
          />
        </main>
      </div>
    </div>
  );
};

export default RegisterPage;
