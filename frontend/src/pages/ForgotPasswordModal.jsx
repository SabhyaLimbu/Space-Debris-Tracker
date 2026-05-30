import React, { useState } from "react";

const ForgotPasswordModal = ({ onClose }) => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // Django backend base URL
  const BASE = `${import.meta.env.VITE_API_URL}/api`;


  const sendOtp = async () => {
    try {
      const res = await fetch(`${BASE}/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      alert(data.message);
      if (res.ok) setStep(2);
    } catch {
      alert("Error sending OTP");
    }
  };

  const verifyOtp = async () => {
    try {
      const res = await fetch(`${BASE}/verify-reset-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();
      alert(data.message);
      if (res.ok) setStep(3);
    } catch {
      alert("OTP verification failed");
    }
  };

  const resetPassword = async () => {
    try {
      const res = await fetch(`${BASE}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, newPassword }),
      });

      const data = await res.json();
      alert(data.message);
      if (res.ok) onClose();
    } catch {
      alert("Password reset failed");
    }
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-black/80 z-[3000]"
      onClick={onClose}
    >
      <div
        className="relative w-[90%] max-w-[400px] p-8 rounded-[20px] text-center text-white"
        style={{
          background: "rgba(10,10,10,0.95)",
          boxShadow: "0 0 40px rgba(255,255,255,0.1)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute top-3 right-3 bg-transparent border-none text-2xl cursor-pointer text-[#ffdd59]"
          onClick={onClose}
        >
          ×
        </button>

        <h2 className="text-[#ffdd59] mb-4">Reset Password</h2>

        {step === 1 && (
          <>
            <input
              className="w-full py-3 px-4 my-2 rounded-lg border border-gray-700 bg-gray-950 text-white"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button
              onClick={sendOtp}
              className="mt-3 w-full py-3 rounded-lg bg-[#ffdd59] text-black font-bold hover:scale-105 transition"
            >
              Send OTP
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <input
              className="w-full py-3 px-4 my-2 rounded-lg border border-gray-700 bg-gray-950 text-white"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            <button
              onClick={verifyOtp}
              className="mt-3 w-full py-3 rounded-lg bg-[#ffdd59] text-black font-bold hover:scale-105 transition"
            >
              Verify OTP
            </button>
          </>
        )}

        {step === 3 && (
          <>
            <input
              className="w-full py-3 px-4 my-2 rounded-lg border border-gray-700 bg-gray-950 text-white"
              type="password"
              placeholder="Enter New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <button
              onClick={resetPassword}
              className="mt-3 w-full py-3 rounded-lg bg-[#ffdd59] text-black font-bold hover:scale-105 transition"
            >
              Reset Password
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordModal;
