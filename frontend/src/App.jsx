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
import AwarenessModule from "./pages/AwarenessModule";
import HelpPage from "./pages/HelpPage";
import Profile from "./pages/Profile";
import AccessibilityToolbar from "./Components/AccessibilityToolbar";

import "./index.css";

/* ── key used by useTour in WelcomeTour.jsx ── */
const FRESH_LOGIN_KEY = "spacetracker_fresh_login";

function App() {
  const [token,             setToken]             = useState(localStorage.getItem("token"));
  const [isLoggedIn,        setIsLoggedIn]        = useState(!!localStorage.getItem("token"));
  const [showLoginModal,    setShowLoginModal]    = useState(false);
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

  /* ── Normal signup ── */
  const signup = async (username, email, password, password2) => {
    try {
      const res = await API.post("register/", { username, email, password, password2 });
      return { ok: true, data: res.data };
    } catch (error) {
      return {
        ok: false,
        errors: error.response?.data || { detail: ["Signup failed"] },
      };
    }
  };

  /* ── Normal login ── */
  const login = async (username, password) => {
    try {
      const res = await API.post("login/", { username, password });
      if (!res.data?.access) {
        return { ok: false, errors: { detail: ["Invalid server response"] } };
      }
      /* ✅ Set fresh login flag — tour will show on /tracking */
      sessionStorage.setItem(FRESH_LOGIN_KEY, "true");
      setToken(res.data.access);
      return { ok: true };
    } catch (error) {
      console.log("RAW ERROR DATA:", JSON.stringify(error.response?.data));
      return {
        ok: false,
        errors: error.response?.data || { detail: ["Login failed"] },
      };
    }
  };

  /* ── Google login ── */
  const loginWithGoogle = async (accessToken, userInfo) => {
    try {
      const res = await API.post("google/login/", {
        access_token: accessToken,
      });

      if (!res.data?.access) {
        throw new Error("Invalid Google login response");
      }

      /* ✅ Set fresh login flag — tour will show on /tracking */
      sessionStorage.setItem(FRESH_LOGIN_KEY, "true");
      setToken(res.data.access);
    } catch (err) {
      console.error("Google login error:", err.response?.data || err.message);
      throw err;
    }
  };

  /* ── Logout ── */
  const logout = () => {
    /* Clear fresh login flag on logout */
    sessionStorage.removeItem(FRESH_LOGIN_KEY);
    setToken(null);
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
                <div className="flex-1">
                  <Homepage onGetStarted={() => setShowRegisterModal(true)} />
                </div>
                <Footer />
              </>
            }
          />

          <Route path="/tracking"   element={isLoggedIn ? <TrackingDashboard /> : <Navigate to="/" replace />} />
          <Route path="/analytics"  element={isLoggedIn ? <AnalyticsPage />     : <Navigate to="/" replace />} />
          <Route path="/detection"  element={isLoggedIn ? <DetectionPage />     : <Navigate to="/" replace />} />
          <Route path="/prediction" element={isLoggedIn ? <PredictionPage />    : <Navigate to="/" replace />} />
          <Route path="/comparison" element={isLoggedIn ? <ComparisonPage />    : <Navigate to="/" replace />} />
          <Route path="/reports"    element={isLoggedIn ? <ReportsPage />       : <Navigate to="/" replace />} />
          <Route path="/collisions" element={isLoggedIn ? <CollisionsPage />    : <Navigate to="/" replace />} />
          <Route path="/maneuvers"  element={isLoggedIn ? <ManeuversPage />     : <Navigate to="/" replace />} />
          <Route path="/objects"    element={isLoggedIn ? <ObjectsPage />       : <Navigate to="/" replace />} />
          <Route path="/profile"    element={isLoggedIn ? <Profile />           : <Navigate to="/" replace />} />

          <Route path="/privacy-policy"           element={<Privacy />} />
          <Route path="/terms-of-use"             element={<Terms />} />
          <Route path="/privacy-settings"         element={<PrivacySettings />} />
          <Route path="/privacy-history"          element={<PrivacyHistory />} />
          <Route path="/vulnerability-disclosure" element={<VulnerabilityDisclosure />} />
          <Route path="/security"                 element={<Security />} />
          <Route path="/awareness"                element={
            <AwarenessModule
              isLoggedIn={isLoggedIn}
              onRegisterClick={() => setShowRegisterModal(true)}
            />}
          />
          <Route path="/mission"   element={<MissionPage />} />
          <Route path="/help"      element={<HelpPage />} />
          <Route path="*"          element={<Navigate to="/" replace />} />
        </Routes>

        {showLoginModal && (
          <LoginModal
            onClose={() => setShowLoginModal(false)}
            login={login}
            loginWithGoogle={loginWithGoogle}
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
            loginWithGoogle={loginWithGoogle}
            onSwitchToLogin={() => {
              setShowRegisterModal(false);
              setShowLoginModal(true);
            }}
          />
        )}
      </div>
      <AccessibilityToolbar />
      <ScrollToTopButton />
    </Router>
  );
}

export default App;