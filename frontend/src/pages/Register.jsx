import React, { useState, useContext, useEffect } from "react";
import { AuthContext } from "../auth/AuthContext";
import { useNavigate } from "react-router-dom";

const Register = () => {
  const { signup, googleLogin } = useContext(AuthContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });

  useEffect(() => {
    const handleGoogleResponse = async (response) => {
      try {
        await googleLogin(response.credential);
        navigate("/protected");
      } catch {
        alert("Google signup failed");
      }
    };

    const initGoogle = () => {
      if (window.google && window.google.accounts) {
        window.google.accounts.id.initialize({
          client_id: "133751148687-7sffe4lnvvam5svcqjnqe92ihrmhoslj.apps.googleusercontent.com",
          callback: handleGoogleResponse,
          ux_mode: "popup",
        });

        const btn = document.getElementById("googleSignupBtn");
        if (btn) btn.innerHTML = "";

        window.google.accounts.id.renderButton(btn, {
          theme: "outline",
          size: "large",
          width: 320,
        });
      }
    };

    const timer = setTimeout(initGoogle, 500);
    return () => clearTimeout(timer);
  }, [googleLogin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await signup(form.username, form.email, form.password);
      alert("Signup successful! Please log in.");
      navigate("/login");
    } catch {
      alert("Signup failed");
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "3rem" }}>
      <form onSubmit={handleSubmit}>
        <h2>Register</h2>
        <input
          placeholder="Username"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
        /><br/>
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        /><br/>
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        /><br/>
        <button type="submit">Sign Up</button>
      </form>

      <hr style={{ margin: "20px 0" }} />
      <div id="googleSignupBtn"></div>
    </div>
  );
};

export default Register;
