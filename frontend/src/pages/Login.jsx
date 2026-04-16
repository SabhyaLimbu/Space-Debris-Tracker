import React, { useState, useContext, useEffect } from "react";
import { AuthContext } from "../auth/AuthContext";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const { login, googleLogin } = useContext(AuthContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });

  useEffect(() => {
    const handleGoogleResponse = async (response) => {
      try {
        await googleLogin(response.credential);
        navigate("/protected");
      } catch {
        alert("Google login failed");
      }
    };

    const initGoogle = () => {
      if (window.google && window.google.accounts) {
        window.google.accounts.id.initialize({
          client_id:"133751148687-7sffe4lnvvam5svcqjnqe92ihrmhoslj.apps.googleusercontent.com",
          callback: handleGoogleResponse,
          ux_mode: "popup", // 🔥 prevents COOP/403 issues
        });

        const btn = document.getElementById("googleBtn");
        if (btn) btn.innerHTML = "";

        window.google.accounts.id.renderButton(btn, {
          theme: "outline",
          size: "large",
          width: 300,
        });
      }
    };

    const timer = setTimeout(initGoogle, 500);
    return () => clearTimeout(timer);
  }, [googleLogin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(form.username, form.password);
      navigate("/protected");
    } catch {
      alert("Invalid credentials");
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "3rem" }}>
      <form onSubmit={handleSubmit}>
        <h2>Login</h2>
        <input
          placeholder="Username"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
        /><br/>
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        /><br/>
        <button type="submit">Login</button>
      </form>

      <hr style={{ margin: "20px 0" }} />
      <div id="googleBtn"></div>
    </div>
  );
};

export default Login;
