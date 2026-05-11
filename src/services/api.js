
import { ONBOARDING_BASE, PRICE_MODEL_BASE } from "../config.js";
import apiClient from "./apiClient";

/**
 * Public Data & Categories
 */
export const fetchCategories = () =>
  apiClient.get(`${ONBOARDING_BASE}/api/public/get/all/categories`); 

export const fetchHardwareDetails = () =>
  apiClient.get(`${ONBOARDING_BASE}/api/public/get/all/hardware/details`);  

export const fetchBranchValidations = () =>
  apiClient.get(`${ONBOARDING_BASE}/api/public/get/branch/validations`);

export const fetchRateCards = (page = 0, size = 10) =>
  apiClient.get(`${PRICE_MODEL_BASE}/api/dashboard/rate-cards/paginated`, {
    params: { page, size }
  });

export const fetchMetaDocuments = () =>
  apiClient.get(`${ONBOARDING_BASE}/api/public/meta-documents`);

/**
 * Identity & Verification
 */
export const verifyFace = (emiratesId, selfieBase64) =>
  apiClient.post(`${ONBOARDING_BASE}/api/public/verify/face`, {
    emiratesId: Number(emiratesId),
    selfie: selfieBase64
  });

/**
 * Registration & Onboarding
 */
export const saveRegistration = (registrationData, files) => {
  const formData = new FormData();
  const dataBlob = new Blob([JSON.stringify(registrationData)], { type: 'application/json' });
  formData.append('data', dataBlob);

  if (files && typeof files === 'object') {
    Object.values(files).forEach((item) => {
      if (item && item.file && item.name) {
        formData.append(item.name, item.file);
      }
    });
  }

  // Axios automatically sets the correct Content-Type for FormData
  return apiClient.post(`${ONBOARDING_BASE}/api/public/save`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

/**
 * Authentication & Password Management
 */
export const forgotPassword = (email) =>
  apiClient.post(`${ONBOARDING_BASE}/api/public/spoc/forgot-password`, null, {
    params: { email }
  });

export const resetPassword = (token, newPassword) =>
  apiClient.post(`${ONBOARDING_BASE}/api/public/spoc/reset-password`, null, {
    params: { token, newPassword }
  });

export const changePassword = (currentPassword, newPassword) =>
  apiClient.post(`${ONBOARDING_BASE}/api/change-password`, {
    currentPassword,
    newPassword
  });