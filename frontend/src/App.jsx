import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import API from "./api/axios";

import LoginModal from "./pages/LoginModal";
import RegisterModal from "./pages/RegisterModal";
import Homepage from "./pages/Homepage";
import TrackingDashboard from "./pages/TrackingDashboard";
import AnalyticsPage from "./pages/AnalyticsPage";
import DetectionPage from "./pages/DetectionPage";
import PredictionPage from "./pages/PredictionPage";
import ComparisonPage from "./pages/ComparisonPage";
import ReportsPage from "./pages/ReportsPage";
import CollisionsPage from "./pages/CollisionsPage";
import ManeuversPage from "./pages/ManeuversPage";
import ObjectsPage from "./pages/ObjectsPage";
import { Navbar } from "./Components/Navbar";
import { Footer } from "./Components/Footer";
import ScrollToTopButton from "./Components/ScrollToTopButton";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import PrivacySettings from "./pages/PrivacySettings";
import PrivacyHistory from "./pages/PrivacyHistory";
import VulnerabilityDisclosure from "./pages/VulnerabilityDisclosure";
import Security from "./pages/Security";
import MissionPage from "./pages/MissionPage";
import MonitoringModule from "./pages/MonitoringModule";
import DebrisModule from "./pages/DebrisModule";
import RiskModule from "./pages/RiskModule";
import AwarenessModule from "./pages/AwarenessModule";
import Stars from "./Components/Stars"; // Added for space background
import Profile from "./pages/Profile";
import "./index.css";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [message, setMessage] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(!!token);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
      setIsLoggedIn(true);
    } else {
      localStorage.removeItem("token");
      setIsLoggedIn(false);
    }
  }, [token]);

  const signup = async (username, email, password, password2) => {
    try {
      const res = await API.post("register/", { username, email, password, password2 });
      return { ok: true, data: res.data };
    } catch (error) {
      return {
        ok: false,
        errors: error.response?.data || { detail: "Signup failed" },
      };
    }
  };

  const login = async (username, password) => {
    try {
      const res = await API.post("login/", { username, password });

      if (!res.data?.access) {
        return { ok: false, errors: { detail: ["Invalid server response"] } };
      }

      setToken(res.data.access);
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        errors: error.response?.data || { detail: ["Login failed"] },
      };
    }
  };

  const loginWithGoogle = async (googleAccessToken) => {
    const res = await API.post("google/login/", {
      access_token: googleAccessToken,
    });

    if (!res.data?.access) {
      throw new Error("Invalid Google login response");
    }

    setToken(res.data.access);
  };

  const getProtected = async () => {
    if (!token) return;
    try {
      const res = await API.get("protected/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage(res.data.message);
    } catch {
      alert("Session expired or invalid token. Please log in again.");
      logout();
    }
  };

  const logout = () => {
    setToken(null);
    setMessage("");
  };

  return (
    <Router>
      <div className="flex flex-col min-h-screen w-screen overflow-x-hidden">
        <Routes>
          <Route
            path="/"
            element={
              <>
                <Navbar
                  isLoggedIn={isLoggedIn}
                  onLoginClick={() => setShowLoginModal(true)}
                  onRegisterClick={() => setShowRegisterModal(true)}
                  onLogoutClick={logout}
                />

                <div className="flex-1 mt-24">
                  <Homepage onGetStarted={() => setShowRegisterModal(true)} />

                  {/*  WELCOME BACK SECTION */}
                  {/* {isLoggedIn && (
                    <div
                      className="relative flex flex-col items-center justify-center text-center py-24"
                      style={{
                        background: "radial-gradient(circle at top, #000000, #0d0d0d 90%)",
                      }}
                    >
                      <Stars count={70} />

                      <h3 className="text-4xl font-bold mb-10 text-white z-10">
                        Welcome To Space Debris Tracker
                      </h3>

                      <div className="flex gap-8 z-10">
                        <button
                          onClick={getProtected}
                          className="px-8 py-3 rounded-xl font-bold bg-[#ffdd59] text-black text-lg transition-all duration-300 hover:scale-105 shadow-[0_0_25px_rgba(255,221,89,0.7)]"
                        >
                          Get Protected Data
                        </button>

                        <button
                          onClick={logout}
                          className="px-8 py-3 rounded-xl font-bold bg-[#ffdd59] text-black text-lg transition-all duration-300 hover:scale-105 shadow-[0_0_25px_rgba(255,221,89,0.7)]"
                        >
                          Logout
                        </button>
                      </div>

                      {message && <p className="mt-6 text-gray-300 z-10">{message}</p>}
                    </div>
                  )} */}
                </div>

                <Footer />
              </>
            }
          />

          <Route path="/tracking" element={isLoggedIn ? <TrackingDashboard /> : <Navigate to="/" replace />} />
          <Route path="/analytics" element={isLoggedIn ? <AnalyticsPage /> : <Navigate to="/" replace />} />
          <Route path="/detection" element={isLoggedIn ? <DetectionPage /> : <Navigate to="/" replace />} />
          <Route path="/prediction" element={isLoggedIn ? <PredictionPage /> : <Navigate to="/" replace />} />
          <Route path="/comparison" element={isLoggedIn ? <ComparisonPage /> : <Navigate to="/" replace />} />
          <Route path="/reports" element={isLoggedIn ? <ReportsPage /> : <Navigate to="/" replace />} />
          <Route path="/collisions" element={isLoggedIn ? <CollisionsPage /> : <Navigate to="/" replace />} />
          <Route path="/maneuvers" element={isLoggedIn ? <ManeuversPage /> : <Navigate to="/" replace />} />
          <Route path="/objects" element={isLoggedIn ? <ObjectsPage /> : <Navigate to="/" replace />} />
          <Route path="/privacy-policy" element={<Privacy />} />
          <Route path="/terms-of-use" element={<Terms />} />
          <Route path="/privacy-settings" element={<PrivacySettings />} />
          <Route path="/privacy-history" element={<PrivacyHistory />} />
          <Route path="/vulnerability-disclosure" element={<VulnerabilityDisclosure />} />
          <Route path="/security" element={<Security />} />
          <Route path="/awareness" element={<AwarenessModule />} />
          <Route path="/mission" element={<MissionPage />} />
          <Route path="/awareness/monitoring" element={<MonitoringModule />} />
          <Route path="/awareness/debris" element={<DebrisModule />} />
          <Route path="/awareness/risk" element={<RiskModule />} />
          <Route path="*" element={<Navigate to="/" replace />} />
          <Route path="/profile" element={isLoggedIn ? <Profile /> : <Navigate to="/" replace />} />
        </Routes>

        {showLoginModal && (
          <LoginModal
            onClose={() => setShowLoginModal(false)}
            login={login}
            onSwitchToRegister={() => {
              setShowLoginModal(false);
              setShowRegisterModal(true);
            }}
          />
        )}

        {showRegisterModal && (
          <RegisterModal
            onClose={() => setShowRegisterModal(false)}
            signup={signup}
            onSwitchToLogin={() => {
              setShowRegisterModal(false);
              setShowLoginModal(true);
            }}
          />
        )}
      </div>
      <ScrollToTopButton />
    </Router>
  );
}

export default App;
