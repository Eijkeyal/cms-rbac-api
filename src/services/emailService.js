import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

transporter.verify((error) => {
  if (error) {
    console.log("Email transporter error", error);
  } else {
    console.log("Email transporter is ready");
  }
});

//send otp verification
export const sendOTPEmail = async (email, otp, name) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: email,
    subject: "Verify your email",
    text: `Hello ${name || "user"},
    Thank you for registering. Your OTP is ${otp}
    This otp will expire in 10 minutes.`,
  };
  try {
    await transporter.sendMail(mailOptions);
    console.log(`OTP email sent to ${email}`);
    return { success: true };
  } catch (error) {
    console.error("OTP email failed", error);
    throw new Error("Failed to send OTP email");
  }
};
//send welocme email after registration
export const sendWelcomeEmail = async (email, name) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: email,
    subject: "Welcome to the Content Management System",
    text: `Hello ${name || "User"}, 
    Your email has been Successfully verified. 
    Now you can log in and start using our Content Management Platform.
    Thank you!`,
  };
  try {
    await transporter.sendMail(mailOptions);
    console.log(`Welcome emai sent to ${email}`);
    return { success: true };
  } catch (error) {
    console.error("Welcome Failed:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};
//for reset password otp
export const sendPasswordResetOTP = async (email, otp, name) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: email,
    subject: "Password Reset OTP",
    text: ` Hello ${name || "User"}
    You requested to reset your Password.
    Your OTP is :${otp}
    This OTP willl expire in 10 minutes.`,
  };
  try {
    await transporter.sendMail(mailOptions);
    console.log(`Password reset OTP send to ${email}`);
    return { success: true };
  } catch (error) {
    console.error("Password reste OTP Failled:", error);
    throw new Error("Failed to send password Reset OTP");
  }
};
export default {
  sendOTPEmail,
  sendWelcomeEmail,
  sendPasswordResetOTP,
};
