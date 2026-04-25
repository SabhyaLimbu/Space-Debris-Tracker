import React, { useState, useEffect } from "react";
import Stars from "../Components/Stars";

const RegisterModal = ({ onClose, signup, loginWithGoogle, onSwitchToLogin }) => {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    password2: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `
      @keyframes float { 0%,100% {transform: translateY(0);} 50% {transform: translateY(-8px);} }
      @keyframes twinkle { 0%,100% {opacity:0.8;} 50% {opacity:0.2;} }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  useEffect(() => {
    const initGoogle = () => {
      if (window.google && window.google.accounts) {
        window.google.accounts.id.initialize({
          client_id: "133751148687-4atncj6bcvsli07pm1kjqhh8rri9aldv.apps.googleusercontent.com",
          callback: async (response) => {
            try {
              await loginWithGoogle(response.credential);
              onClose();
            } catch (err) {
              alert("Google signup failed. Please try again.");
            }
          },
          ux_mode: "popup",
        });

        window.google.accounts.id.renderButton(
          document.getElementById("googleSignupBtn"),
          { theme: "filled_black", size: "large", width: 380, text: "signup_with" }
        );
      }
    };

    const timer = setTimeout(initGoogle, 500);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.password2) {
      alert("Passwords do not match!");
      return;
    }

    const result = await signup(
      form.username,
      form.email,
      form.password,
      form.password2
    );

    if (result.ok) {
      alert("Signup successful! You can now log in.");
      onClose();
    } else {
      const messages = Object.values(result.errors).flat().join("\n");
      alert("Signup failed:\n" + messages);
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

        <h2 className="text-[#ffdd59] mb-4">Register</h2>

        <form onSubmit={handleSubmit}>
          <input
            className="w-full py-3.5 px-5 my-2.5 rounded-lg border border-gray-700 bg-gray-950 text-white"
            placeholder="Username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            required
          />

          <input
            className="w-full py-3.5 px-5 my-2.5 rounded-lg border border-gray-700 bg-gray-950 text-white"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />

          <div className="relative w-full">
            <input
              className="w-full py-3.5 px-5 pr-12 my-2.5 rounded-lg border border-gray-700 bg-gray-950 text-white"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
            <span
              className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-[#ffdd59]"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "🙈" : "👁"}
            </span>
          </div>

          <div className="relative w-full">
            <input
              className="w-full py-3.5 px-5 pr-12 my-2.5 rounded-lg border border-gray-700 bg-gray-950 text-white"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm Password"
              value={form.password2}
              onChange={(e) => setForm({ ...form, password2: e.target.value })}
              required
            />
            <span
              className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-[#ffdd59]"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? "🙈" : "👁"}
            </span>
          </div>

          <button
            type="submit"
            className="mt-4 w-full py-3 rounded-lg bg-[#ffdd59] text-black font-bold hover:scale-105 transition"
          >
            Sign Up
          </button>
        </form>

        <p className="text-sm text-gray-400 mt-6">
          Already have an account?{" "}
          <span
            className="text-[#ffdd59] cursor-pointer hover:underline"
            onClick={onSwitchToLogin}
          >
            Login
          </span>
        </p>

        <div className="text-center my-5 text-gray-400">— OR —</div>

        <div className="mt-2 w-full flex justify-center">
          <div id="googleSignupBtn" style={{ height: "48px" }}></div>
        </div>
      </div>
    </div>
  );
};

export default RegisterModal;