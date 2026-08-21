import jwt from "jsonwebtoken";
import crypto from "crypto"; 
import prisma from "../config/prisma.js";


export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      permissions: user.permissions || [],
    },
    process.env.ACCESS_TOKEN_SECRET || "access-secret-key",
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY || "15m",
    },
  );
};


export const generateRefreshToken = async (user) => {
  
  const token = crypto.randomBytes(64).toString("hex");

  await prisma.refreshToken.create({
    
    data: {
      token,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
  });

  return token;
};

export const verifyAccessToken = (token) => {
  try {
    return jwt.verify(
      token,
      process.env.ACCESS_TOKEN_SECRET || "access-secret-key",
    );
  } catch (error) {
    return null;
  }
};


export const refreshAccessToken = async (refreshToken) => {
  
  const storedToken = await prisma.refreshToken.findUnique({
    
    where: {
      token: refreshToken,
    },
    include: { user: true },
  });

  if (
    !storedToken ||
    storedToken.revoked ||
    storedToken.expiresAt < new Date() 
  ) {
    throw new Error("Invalid or expired refresh token"); 
  }

  const newAccessToken = generateAccessToken(storedToken.user);

  return {
    accessToken: newAccessToken,
    user: {
      id: storedToken.user.id,
      name: storedToken.user.name,
      email: storedToken.user.email,
      role: storedToken.user.role,
      permissions: storedToken.user.permissions,
    },
  };
};

export const revokeRefreshToken = async (refreshToken) => {
  await prisma.refreshToken.update({
    where: {
      token: refreshToken,
    },
    data: {
      revoked: true,
    },
  });
};

export default {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  refreshAccessToken, 
  revokeRefreshToken,
};
