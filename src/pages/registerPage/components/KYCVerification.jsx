import React, { useState, useRef, useEffect } from 'react';
import { verifyFace } from '../../../services/api';
import Swal from 'sweetalert2';
// Import the SDK to ensure it's loaded
import '../../../utils/face/sdk.js';

const KYCVerification = ({ emiratesId, selfieBase64, setSelfieBase64, isVerified, setIsVerified, showKycError }) => {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState(selfieBase64 || null);
  const [isVerifying, setIsVerifying] = useState(false);

  const startCamera = async () => {
    setIsCameraActive(true);
    setCapturedImage(null);
    
    // Small delay to ensure the container div is rendered
    setTimeout(async () => {
      if (!window.initSelfieCapture) {
        console.error("Face SDK not found on window");
        Swal.fire('Error', 'Face Verification SDK failed to load.', 'error');
        setIsCameraActive(false);
        return;
      }

      try {
        await window.initSelfieCapture({
          containerId: 'sdk-container',
          onResult: ({ selfieDataUrl }) => {
            setCapturedImage(selfieDataUrl);
            setSelfieBase64(selfieDataUrl);
            setIsCameraActive(false);
            // Auto-trigger backend verification
            handleVerify(selfieDataUrl);
          },
          modelPath: './models'
        });
      } catch (err) {
        console.error("SDK initialization failed:", err);
        Swal.fire('Camera Error', 'Could not initialize the camera or detection models.', 'error');
        setIsCameraActive(false);
      }
    }, 100);
  };

  const handleVerify = async (imageData) => {
    const imgToUse = imageData || capturedImage;
    if (!emiratesId || !imgToUse) return;

    setIsVerifying(true);
    try {
      const base64Selfie = imgToUse.split(',')[1];
      const cleanId = emiratesId.replace(/-/g, '');
      const response = await verifyFace(cleanId, base64Selfie);

      if (response.success) {
        setIsVerified(true);
        Swal.fire({
          icon: 'success',
          title: 'Verification Successful',
          text: response.message || 'Your identity has been verified.',
          confirmButtonColor: '#C5A04D'
        });
      } else {
        setIsVerified(false);
        setCapturedImage(null);
        setSelfieBase64(null);
        Swal.fire({
          icon: 'error',
          title: 'Verification Failed',
          text: response.message || 'Face match failed. Please try again.',
          confirmButtonColor: '#0F172A'
        });
      }
    } catch (error) {
      setIsVerified(false);
      setCapturedImage(null);
      setSelfieBase64(null);
      Swal.fire({
        icon: 'error',
        title: 'API Error',
        text: 'Connection failed. Please try again.',
        confirmButtonColor: '#0F172A'
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-500">
      <div>
        <h2 className="m-0 mb-3 text-2xl font-semibold text-slate-900 flex items-center gap-2">
          <svg className="text-[#C5A04D]" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line>
          </svg>
          Identity Verification (KYC)
        </h2>
        <p className="m-0 text-sm text-slate-500 leading-relaxed max-w-[650px]">
          Live liveness check of <strong className="text-slate-900">the authorized person</strong> is required.
        </p>
      </div>

      <div className="bg-white border border-slate-200 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-sm min-h-[400px]">
        
        <div className="w-full max-w-[400px] mb-8 bg-slate-50 p-5 rounded-lg border border-slate-100 flex flex-col items-center justify-center text-center">
          <span className="block text-[11px] font-[900] text-slate-500 uppercase tracking-wider mb-1">EMIRATES ID</span>
          <span className="text-[16px] font-[800] text-slate-900 tracking-tight">{emiratesId || 'Not provided'}</span>
        </div>

        {!isCameraActive && !capturedImage ? (
          <>
            <div className="w-16 h-16 bg-[#EFF6FF] text-[#2563EB] rounded-full flex items-center justify-center mb-6">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                <circle cx="12" cy="13" r="4"></circle>
              </svg>
            </div>
            <h3 className="m-0 mb-2 text-xl font-bold text-slate-900">Start Liveness Check</h3>
            <p className="m-0 mb-8 text-[14px] text-[#7B879A] font-medium max-w-[340px] leading-relaxed">
              You will be asked to hold still for the capture.
            </p>
            <button
              onClick={startCamera}
              className="flex items-center gap-3 bg-[#C5A04D] text-white border-none rounded-lg py-3 px-8 text-[15px] font-bold cursor-pointer transition-all hover:bg-[#B08E42] shadow-md active:scale-95"
            >
              Start Verification
            </button>
          </>
        ) : isCameraActive ? (
          <div className="w-full flex flex-col items-center">
            {/* SDK Injection Container with Dynamic Height to prevent cropping */}
            <div 
              id="sdk-container" 
              className="w-full max-w-[480px] min-h-[360px] rounded-xl overflow-hidden bg-slate-900 shadow-2xl mb-6 border-4 border-slate-200 relative flex items-center justify-center"
            >
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 gap-3 z-0">
                <svg className="animate-spin" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                   <line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line>
                </svg>
                <span className="text-[12px] font-bold uppercase tracking-widest">Initializing Camera...</span>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setIsCameraActive(false)}
                className="bg-slate-100 text-slate-600 border border-slate-200 rounded-lg py-2.5 px-10 text-sm font-bold cursor-pointer transition-all hover:bg-slate-200"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full flex flex-col items-center">
            <div className={`relative w-full max-w-[480px] rounded-xl overflow-hidden bg-slate-100 shadow-md mb-6 border-4 ${isVerified ? 'border-[#16A34A]/30' : 'border-[#C5A04D]/20'}`}>
              <img src={capturedImage} alt="Captured" className="w-full h-auto block" />
              {isVerified && (
                <div className="absolute top-3 right-3 bg-[#16A34A] text-white p-1 rounded-full shadow-lg">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </div>
              )}
            </div>

            <div className="flex flex-col items-center gap-4">
              {!isVerifying && (
                <button
                  onClick={() => { 
                    setCapturedImage(null); 
                    setSelfieBase64(null);
                    setIsVerified(false);
                    startCamera(); 
                  }}
                  className="bg-white text-slate-600 border border-slate-200 rounded-lg py-2.5 px-8 text-sm font-bold cursor-pointer transition-all hover:bg-slate-50 flex items-center gap-2"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M23 4v6h-6"></path><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
                  </svg>
                  {isVerified ? 'Retake Photo' : 'Retake'}
                </button>
              )}

              {isVerifying && (
                <div className="flex items-center gap-2 text-[#C5A04D] font-bold">
                  <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line><line x1="2" y1="12" x2="6" y2="12"></line><line x1="18" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>
                  </svg>
                  Verifying Identity...
                </div>
              )}

              {isVerified && !isVerifying && (
                <div className="flex items-center gap-2 text-[#16A34A] font-bold py-2 px-6 bg-[#16A34A]/10 rounded-full">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  Identity Verified
                </div>
              )}
            </div>
          </div>
        )}
        {showKycError && !isVerified && !isCameraActive && (
          <div className="mt-6 text-center">
            <span className="text-[12px] text-red-500 font-bold animate-pulse italic">Verification is required *</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default KYCVerification;