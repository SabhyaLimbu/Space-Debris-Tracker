import React, { useState, useEffect, useRef } from "react";
import Stars from "../Components/Stars";

const CLIENT_ID = "133751148687-4atncj6bcvsli07pm1kjqhh8rri9aldv.apps.googleusercontent.com";

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 48 48">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
  </svg>
);

const RegisterModal = ({ onClose, signup, loginWithGoogle, onSwitchToLogin }) => {
  const [form, setForm] = useState({ username: "", email: "", password: "", password2: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const clientRef = useRef(null);

  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `@keyframes spin { to { transform: rotate(360deg); } }`;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  // Initialize Google OAuth2 token client
  useEffect(() => {
    const tryInit = () => {
      if (!window.google?.accounts?.oauth2) return false;

      clientRef.current = window.google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: "openid email profile",
        callback: async (tokenResponse) => {
          if (tokenResponse.error) {
            setError("Google signup failed: " + tokenResponse.error);
            setGoogleLoading(false);
            return;
          }
          try {
            const userInfo = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
              headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
            }).then((r) => r.json());

            await loginWithGoogle(tokenResponse.access_token, userInfo);
            onClose();
          } catch (err) {
            setError("Google signup failed. Please try again.");
          } finally {
            setGoogleLoading(false);
          }
        },
      });
      return true;
    };

    let attempts = 0;
    const interval = setInterval(() => {
      const done = tryInit();
      attempts++;
      if (done || attempts >= 20) clearInterval(interval);
    }, 300);

    return () => clearInterval(interval);
  }, []);

  const handleGoogleClick = () => {
    if (!clientRef.current) {
      setError("Google is still loading. Please wait a moment and try again.");
      return;
    }
    setGoogleLoading(true);
    setError("");
    clientRef.current.requestAccessToken();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.password !== form.password2) {
      setError("Passwords do not match!");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      const result = await signup(form.username, form.email, form.password, form.password2);
      if (result.ok) {
        setSuccess("Account created! Redirecting to login...");
        setTimeout(() => onSwitchToLogin(), 1500);
      } else {
        const msg = Object.values(result.errors).flat().join(" ");
        setError(msg || "Registration failed. Please try again.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed top-0 left-0 w-screen h-screen flex justify-center items-center z-[2000]"
      style={{ background: "radial-gradient(circle at top, #000000, #0d0d0d 90%)" }}
      onClick={onClose}
    >
      <Stars count={50} />

      <div
        className="relative w-[90%] max-w-[450px] p-10 rounded-[20px] text-center overflow-hidden text-white z-10"
        style={{ background: "rgba(10,10,10,0.95)", boxShadow: "0 0 40px rgba(255,255,255,0.1)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute top-3 right-3 bg-transparent border-none text-2xl cursor-pointer text-[#ffdd59]"
          onClick={onClose}
        >×</button>

        <h2 className="text-[#ffdd59] mb-4">Register</h2>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-lg text-sm border"
            style={{ background: "rgba(255,60,60,0.1)", borderColor: "rgba(255,60,60,0.4)", color: "#ff6b6b" }}>
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 px-4 py-3 rounded-lg text-sm border"
            style={{ background: "rgba(0,255,100,0.08)", borderColor: "rgba(0,255,100,0.3)", color: "#4ade80" }}>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <input
            className="w-full py-3.5 px-5 my-2.5 rounded-lg border border-gray-700 bg-gray-950 text-white"
            placeholder="Username"
            value={form.username}
            onChange={(e) => { setForm({ ...form, username: e.target.value }); setError(""); }}
            required
          />
          <input
            className="w-full py-3.5 px-5 my-2.5 rounded-lg border border-gray-700 bg-gray-950 text-white"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => { setForm({ ...form, email: e.target.value }); setError(""); }}
            required
          />

          <div className="relative w-full">
            <input
              className="w-full py-3.5 px-5 pr-12 my-2.5 rounded-lg border border-gray-700 bg-gray-950 text-white"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={form.password}
              onChange={(e) => { setForm({ ...form, password: e.target.value }); setError(""); }}
              required
            />
            <span
              className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-[#ffdd59]"
              onClick={() => setShowPassword(!showPassword)}
            >{showPassword ? "🙈" : "👁"}</span>
          </div>

          <div className="relative w-full">
            <input
              className="w-full py-3.5 px-5 pr-12 my-2.5 rounded-lg border border-gray-700 bg-gray-950 text-white"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm Password"
              value={form.password2}
              onChange={(e) => { setForm({ ...form, password2: e.target.value }); setError(""); }}
              required
            />
            <span
              className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-[#ffdd59]"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >{showConfirmPassword ? "🙈" : "👁"}</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-4 w-full py-3 rounded-lg bg-[#ffdd59] text-black font-bold hover:scale-105 transition disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <p className="text-sm text-gray-400 mt-6">
          Already have an account?{" "}
          <span className="text-[#ffdd59] cursor-pointer hover:underline" onClick={onSwitchToLogin}>
            Login
          </span>
        </p>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-gray-700"></div>
          <span className="text-gray-500 text-sm">OR</span>
          <div className="flex-1 h-px bg-gray-700"></div>
        </div>

        {/* ✅ Custom button that triggers REAL Google popup */}
        <button
          onClick={handleGoogleClick}
          disabled={googleLoading}
          className="w-full py-3 rounded-lg font-bold text-base cursor-pointer transition-all duration-300 hover:scale-105 flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed"
          style={{ background: "#ffffff", color: "#000000", border: "none" }}
        >
          {googleLoading ? (
            <>
              <div style={{
                width: 18, height: 18,
                border: "2px solid #ccc",
                borderTopColor: "#4285F4",
                borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
                flexShrink: 0,
              }} />
              Signing up...
            </>
          ) : (
            <>
              <GoogleIcon />
              Sign up with Google
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default RegisterModal;