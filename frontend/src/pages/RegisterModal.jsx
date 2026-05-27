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

const EyeOpen = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);

const EyeOff = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/>
    <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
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
    style.innerHTML = `
      @keyframes spin { to { transform: rotate(360deg); } }
      @keyframes fadeInUp {
        from { opacity: 0; transform: translateY(6px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      @keyframes shake {
        0%,100% { transform: translateX(0); }
        20%      { transform: translateX(-6px); }
        40%      { transform: translateX(6px); }
        60%      { transform: translateX(-4px); }
        80%      { transform: translateX(4px); }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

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
            setSuccess("Account created! Redirecting...");
            setTimeout(() => onClose(), 1800);
          } catch {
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
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    let result;
    try {
      result = await signup(form.username, form.email, form.password, form.password2);
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
      return;
    }
    setLoading(false);

    if (result.ok) {
      setSuccess("Account created! Redirecting to login...");
      setTimeout(() => onSwitchToLogin(), 1500);
      return;
    }

    const errors = result.errors || {};
    const extractMsg = (val) => {
      if (!val) return null;
      if (Array.isArray(val)) return val[0];
      if (typeof val === "string") return val;
      return String(val);
    };
    const msg =
      extractMsg(errors.detail) ||
      extractMsg(errors.non_field_errors) ||
      extractMsg(errors.username) ||
      extractMsg(errors.email) ||
      extractMsg(errors.password) ||
      extractMsg(errors.password2) ||
      extractMsg(Object.values(errors)[0]) ||
      "Registration failed. Please try again.";

    setError(msg);
  };

  const inputStyle = (hasError) => ({
    background: "rgba(255,255,255,0.03)",
    border: hasError ? "1px solid rgba(255,100,100,0.3)" : "1px solid rgba(255,255,255,0.08)",
    outline: "none",
    fontFamily: "'Jost',sans-serif",
    transition: "border-color 0.3s ease",
  });

  return (
    <div
      className="fixed top-0 left-0 w-screen h-screen flex justify-center items-center z-[2000] px-4"
      style={{
        background: "rgba(0,0,0,0.78)",
        backdropFilter: "blur(18px)",
        overflowY: "auto",
        paddingTop: 24,
        paddingBottom: 24,
      }}
      onClick={onClose}
    >
      <Stars count={40} />

      <div
        className="relative w-full max-w-[460px] px-6 sm:px-10 py-8 sm:py-10 rounded-[28px] overflow-hidden text-white z-10"
        style={{
          background: "rgba(8,8,8,0.92)",
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow: "0 0 80px rgba(255,255,255,0.04)",
          animation: error ? "shake 0.4s ease both" : "none",
          maxHeight: "calc(100vh - 48px)",
          overflowY: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{
          position: "absolute", top: "-120px", left: "50%",
          transform: "translateX(-50%)", width: 320, height: 320,
          background: "radial-gradient(circle,rgba(255,255,255,0.05) 0%,transparent 70%)",
          pointerEvents: "none",
        }} />

        <button
          className="absolute top-5 right-5 bg-transparent border-none text-[26px] cursor-pointer"
          style={{ color: "rgba(255,255,255,0.35)" }}
          onClick={onClose}
        >×</button>

        <div style={{ position: "relative", zIndex: 2 }}>
          <div style={{ width: 34, height: 1, background: "rgba(255,255,255,0.14)", margin: "0 auto 22px" }} />

          <p style={{
            color: "rgba(255,255,255,0.35)", fontSize: 9, letterSpacing: "0.32em",
            marginBottom: 18, textAlign: "center", fontWeight: 300,
            textTransform: "uppercase", fontFamily: "'Jost',sans-serif",
          }}>
            Orbital Access
          </p>

          <h2 style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: "clamp(36px,5vw,54px)",
            fontWeight: 300, lineHeight: 1, textAlign: "center",
            marginBottom: 28, color: "#fff", letterSpacing: "-0.03em",
          }}>
            Create<br />
            <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.58)" }}>Account</em>
          </h2>

          {error && !success && (
            <div className="mb-5 px-4 py-3 rounded-xl text-sm border"
              style={{
                background: "rgba(255,60,60,0.06)", borderColor: "rgba(255,100,100,0.2)",
                color: "rgba(255,160,160,0.9)", fontFamily: "'Jost',sans-serif",
                letterSpacing: "0.04em", animation: "fadeInUp 0.3s ease both",
              }}>
              ✕ {error}
            </div>
          )}

          {success && (
            <div className="mb-5 px-4 py-3 rounded-xl text-sm border flex items-center justify-center gap-2"
              style={{
                background: "rgba(100,255,150,0.05)", borderColor: "rgba(100,255,150,0.2)",
                color: "rgba(150,255,180,0.9)", fontFamily: "'Jost',sans-serif",
                letterSpacing: "0.08em", textAlign: "center", animation: "fadeInUp 0.35s ease both",
              }}>
              <span style={{ fontSize: 15 }}>✓</span> {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <input
              className="w-full py-4 px-5 mb-4 rounded-xl text-white text-[15px]"
              style={inputStyle(error)}
              placeholder="Username"
              value={form.username}
              onChange={(e) => { setForm({ ...form, username: e.target.value }); setError(""); }}
              required
            />

            <input
              className="w-full py-4 px-5 mb-4 rounded-xl text-white text-[15px]"
              style={inputStyle(error)}
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => { setForm({ ...form, email: e.target.value }); setError(""); }}
              required
            />

            <div className="relative w-full mb-4">
              <input
                className="w-full py-4 px-5 pr-14 rounded-xl text-white text-[15px]"
                style={inputStyle(error)}
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={form.password}
                onChange={(e) => { setForm({ ...form, password: e.target.value }); setError(""); }}
                required
              />
              <span
                className="absolute right-5 top-1/2 -translate-y-1/2 cursor-pointer"
                style={{ color: "rgba(255,255,255,0.35)", display: "flex", alignItems: "center" }}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff /> : <EyeOpen />}
              </span>
            </div>

            <div className="relative w-full mb-6">
              <input
                className="w-full py-4 px-5 pr-14 rounded-xl text-white text-[15px]"
                style={inputStyle(error)}
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm Password"
                value={form.password2}
                onChange={(e) => { setForm({ ...form, password2: e.target.value }); setError(""); }}
                required
              />
              <span
                className="absolute right-5 top-1/2 -translate-y-1/2 cursor-pointer"
                style={{ color: "rgba(255,255,255,0.35)", display: "flex", alignItems: "center" }}
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <EyeOff /> : <EyeOpen />}
              </span>
            </div>

            <button
              type="submit"
              disabled={loading || !!success}
              className="w-full py-4 rounded-xl transition-all duration-300"
              style={{
                background: success ? "rgba(100,255,150,0.08)" : "rgba(255,255,255,0.06)",
                border: success ? "1px solid rgba(100,255,150,0.2)" : "1px solid rgba(255,255,255,0.12)",
                color: success ? "rgba(150,255,180,0.9)" : "#fff",
                fontFamily: "'Jost',sans-serif", fontSize: 13, letterSpacing: "0.22em",
                textTransform: "uppercase", fontWeight: 400,
                cursor: loading || success ? "default" : "pointer",
              }}
            >
              {loading ? "Creating Account..." : success ? "✓ Created" : "Sign Up"}
            </button>
          </form>

          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-white/10" />
            <span style={{ color: "rgba(255,255,255,0.2)", fontSize: 10, letterSpacing: "0.2em", fontFamily: "'Jost',sans-serif" }}>
              OR
            </span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <button
            onClick={handleGoogleClick}
            disabled={googleLoading || !!success}
            className="w-full py-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-3"
            style={{
              background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
              color: "#fff", fontFamily: "'Jost',sans-serif", fontSize: 13, letterSpacing: "0.08em",
              cursor: googleLoading || success ? "default" : "pointer",
            }}
          >
            {googleLoading ? (
              <>
                <div style={{
                  width: 18, height: 18,
                  border: "2px solid rgba(255,255,255,0.15)",
                  borderTopColor: "rgba(255,255,255,0.6)",
                  borderRadius: "50%", animation: "spin 0.8s linear infinite",
                }} />
                Signing up...
              </>
            ) : (
              <><GoogleIcon /> Continue with Google</>
            )}
          </button>

          <p style={{
            color: "rgba(255,255,255,0.28)", fontSize: 13,
            textAlign: "center", marginTop: 28, fontFamily: "'Jost',sans-serif",
          }}>
            Already have an account?{" "}
            <span onClick={onSwitchToLogin} style={{ color: "rgba(255,255,255,0.75)", cursor: "pointer" }}>
              Login
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterModal;