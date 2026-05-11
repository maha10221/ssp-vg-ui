import React, { useState, useEffect, useRef } from 'react';
import { fetchMetaDocuments } from '../../../services/api';
import Swal from 'sweetalert2';

const DocumentUploadForm = ({ uploadedDocIds, setUploadedDocIds, setUploadedDocuments }) => {
  const [allDocuments, setAllDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [activeDoc, setActiveDoc] = useState(null);
  const [showErrors, setShowErrors] = useState(false);
  const fileInputRef = useRef(null);
  const pageSize = 10;

  useEffect(() => {
    const loadDocs = async () => {
      setLoading(true);
      try {
        const data = await fetchMetaDocuments();
        if (data.success && Array.isArray(data.result)) {
          setAllDocuments(data.result);
        }
      } catch (error) {
        console.error("Error fetching docs:", error);
      } finally {
        setLoading(false);
      }
    };
    loadDocs();
  }, []);

  const totalPages = Math.ceil(allDocuments.length / pageSize);
  const currentDocs = allDocuments.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

  const handleUploadClick = (doc) => {
    setActiveDoc(doc);
    if (fileInputRef.current) {
      fileInputRef.current.value = ''; // Reset input to allow selecting the same file again
      fileInputRef.current.click();
    }
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (!file || !activeDoc) return;

    // Validate File Type & Size (existing logic)
    const extension = file.name.split('.').pop().toLowerCase();
    const expectedType = activeDoc.documentType.toLowerCase();
    const fileSizeKb = file.size / 1024;

    if (extension !== expectedType) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid File Type',
        text: `Please upload a ${expectedType.toUpperCase()} file.`,
        confirmButtonColor: '#0F172A'
      });
      return;
    }

    if (fileSizeKb > activeDoc.documentSizeKb) {
      Swal.fire({
        icon: 'error',
        title: 'File Too Large',
        text: `The maximum allowed size is ${activeDoc.documentSizeKb} KB.`,
        confirmButtonColor: '#0F172A'
      });
      return;
    }

    // Set the file in parent state map
    if (setUploadedDocuments) {
      setUploadedDocuments(prev => ({
        ...prev,
        [activeDoc.id]: {
          file: file,
          name: activeDoc.documentName
        }
      }));
    }

    if (setUploadedDocIds) {
      setUploadedDocIds(prev => {
        if (!prev.includes(activeDoc.id)) return [...prev, activeDoc.id];
        return prev;
      });
    }

    setActiveDoc(null);
  };

  const handleRemoveFile = (docId) => {
    if (setUploadedDocuments) {
      setUploadedDocuments(prev => {
        const next = { ...prev };
        delete next[docId];
        return next;
      });
    }

    if (setUploadedDocIds) {
      setUploadedDocIds(prev => prev.filter(id => id !== docId));
    }
  };

  const validateForm = () => {
    const missingMandatory = allDocuments.filter(doc => doc.mandatory && !uploadedDocIds.includes(doc.id));
    if (missingMandatory.length > 0) {
      setShowErrors(true);

      // Find the first missing document and navigate to its page
      const firstMissingIndex = allDocuments.findIndex(doc => doc.mandatory && !uploadedDocIds.includes(doc.id));
      if (firstMissingIndex !== -1) {
        const targetPage = Math.floor(firstMissingIndex / pageSize);
        setCurrentPage(targetPage);
      }

      return false;
    }
    return true;
  };

  // Expose validation to parent
  useEffect(() => {
    const formElement = document.getElementById('document-upload-form');
    if (formElement) {
      formElement.validateForm = validateForm;
    }
  }, [allDocuments, uploadedDocIds]);

  return (
    <div id="document-upload-form" className="flex flex-col gap-3 animate-in fade-in duration-500">
      <div>
        <h2 className="m-0 mb-1 text-[18px] font-[600] text-[#0f172a] tracking-tight">Upload documents</h2>
        <p className="m-0 text-[12px] text-[#64748b] leading-relaxed font-medium">
          PDF or JPG, up to 1 MB each. Operations reviews within one business day.
        </p>
      </div>

      {/* Hidden file input for handling actual uploads */}
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        onChange={handleFileSelect}
      />

      <div className="flex flex-col gap-4">
        {loading ? (
          // Skeleton Loader
          [...Array(4)].map((_, i) => (
            <div key={i} className="bg-white border border-slate-100 rounded-lg p-5 flex items-center gap-5 shadow-sm animate-pulse">
              <div className="w-12 h-12 rounded-lg bg-slate-100 shrink-0"></div>
              <div className="flex-1">
                <div className="h-4 bg-slate-100 rounded w-1/3 mb-2"></div>
                <div className="h-3 bg-slate-100 rounded w-1/4"></div>
              </div>
              <div className="h-9 w-24 bg-slate-100 rounded-md"></div>
            </div>
          ))
        ) : (
          currentDocs.map((doc) => {
            const isUploaded = (uploadedDocIds || []).includes(doc.id);

            return (
              <div key={doc.id} className={`bg-white border rounded-lg pl-5 py-5 pr-1 flex flex-row items-center justify-between transition-all shadow-sm max-w-[720px] ${showErrors && doc.mandatory && !isUploaded ? 'border-red-200 bg-red-50/10' : 'border-slate-100 hover:border-slate-200'}`}>
                <div className="flex items-center gap-5">
                  <div className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 ${isUploaded ? 'bg-[#F0FDF4] text-[#16A34A]' : 'bg-[#EFF6FF] text-[#2563EB]'}`}>
                    {isUploaded ? (
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    ) : (
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                        <polyline points="17 8 12 3 7 8"></polyline>
                        <line x1="12" y1="3" x2="12" y2="15"></line>
                      </svg>
                    )}
                  </div>
                  <div className="max-w-[400px]">
                    <h4 className="m-0 mb-0.5 text-[15px] font-semibold text-slate-900 leading-tight">
                      {doc.documentLabel}
                      {doc.mandatory && <span className="text-red-500 ml-1 font-bold">*</span>}
                    </h4>
                    <p className="m-0 text-[13px] text-[#7B879A] font-medium leading-tight">
                      {doc.documentType.toUpperCase()} &bull; Max: {doc.documentSizeKb} KB
                    </p>
                    {showErrors && doc.mandatory && !isUploaded && (
                      <p className="m-0 mt-1.5 text-[11px] text-red-500 font-[700] uppercase tracking-wide flex items-center gap-1">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="10"></circle>
                          <line x1="12" y1="8" x2="12" y2="12"></line>
                          <line x1="12" y1="16" x2="12.01" y2="16"></line>
                        </svg>
                        This document is required
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isUploaded ? (
                    <>
                      <button
                        className="w-24 h-8 bg-white text-slate-900 border border-slate-200 rounded-md text-[12px] font-semibold cursor-pointer transition-all hover:bg-slate-50 active:scale-95 shadow-sm whitespace-nowrap flex items-center justify-center"
                        onClick={() => handleUploadClick(doc)}
                      >
                        Replace
                      </button>
                      <button
                        className="p-1 text-slate-400 hover:text-red-500 transition-colors flex items-center justify-center"
                        onClick={() => handleRemoveFile(doc.id)}
                        title="Remove document"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="18" y1="6" x2="6" y2="18"></line>
                          <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="w-24 h-8 bg-[#334155] text-white border-none rounded-md text-[12px] font-semibold cursor-pointer transition-all hover:bg-slate-700 active:scale-95 shadow-sm flex items-center justify-center"
                        onClick={() => handleUploadClick(doc)}
                      >
                        Upload
                      </button>
                      {/* Placeholder to keep Upload button aligned with Replace button */}
                      <div className="w-[22px]" aria-hidden="true"></div>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-2">
          <div className="text-sm text-slate-500 font-medium">
            Page {currentPage + 1} of {totalPages}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
              disabled={currentPage === 0}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-md transition-all ${currentPage === 0
                ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                : "bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                }`}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
              Previous
            </button>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
              disabled={currentPage >= totalPages - 1}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-md transition-all ${currentPage >= totalPages - 1
                ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                : "bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                }`}
            >
              Next
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentUploadForm;