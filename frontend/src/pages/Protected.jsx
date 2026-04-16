import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../auth/AuthContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Protected = () => {
  const { token, logout } = useContext(AuthContext);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    axios.get("http://127.0.0.1:8000/api/protected/", {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then(res => setMessage(res.data.message))
    .catch(() => {
      logout();
      navigate("/login");
    });
  }, [token, navigate, logout]);

  return (
    <div style={{ textAlign: "center", marginTop: "3rem" }}>
      <h2>{message}</h2>
      <button onClick={logout}>Logout</button>
    </div>
  );
};

export default Protected;