import crypto from "crypto";
import bcrypt from "bcryptjs";

// Generate OTP functions
export const generateOTP = () => {
  return crypto.randomInt(100000, 999999).toString();
};

// Generate hash OTP
export const hashOTP = async (otp) => {
  return await bcrypt.hash(otp, 10);
};

// Verify generated OTP
export const verifyOTP = async (plainOTP, hashedOTP) => {
  
  if (!plainOTP || !hashedOTP) return false;
  return await bcrypt.compare(plainOTP, hashedOTP);
};

// Check expiration
export const isOTPExpired = (expiresAt) => {
  
  if (!expiresAt) return true;
  return new Date() > new Date(expiresAt); 
};

// Set expiry time
export const getOTPExpiryTime = (minutes = 10) => {
  return new Date(Date.now() + minutes * 60 * 1000); 
};

export const generateOTPWithExpiry = async () => {
  const otp = generateOTP();
  const hashedOTP = await hashOTP(otp); 
  const expiresAt = getOTPExpiryTime(10); 

  return {
    otp,
    hashedOTP,
    expiresAt, 
  };
};

export default {
  generateOTP,
  hashOTP,
  verifyOTP, 
  isOTPExpired,
  getOTPExpiryTime,
  generateOTPWithExpiry,
};
