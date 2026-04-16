import React, { useContext } from "react";
import { AuthContext } from "../auth/AuthContext";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  return (
    <div style={{ textAlign: "center", marginTop: "3rem" }}>
      <h1>Welcome to Space Debris Tracker</h1>

      {token ? (
        <>
          <p>You are logged in.</p>
          <button onClick={() => navigate("/protected")}>Go to Protected Page</button>
          <br /><br />
          <button onClick={logout}>Logout</button>
        </>
      ) : (
        <>
          <p>Please sign up or log in to continue.</p>
          <button onClick={() => navigate("/register")}>Sign Up</button>
          <br /><br />
          <button onClick={() => navigate("/login")}>Login</button>
        </>
      )}
    </div>
  );
};

export default Home;