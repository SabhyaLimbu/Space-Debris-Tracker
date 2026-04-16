import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const TOUR_KEY = "spacetracker_tour_done";

const steps = [
  {
    title: "Welcome to Space Debris Tracker!",
    subtitle: "Let us show you around in 6 quick steps.",
    body: "This system monitors 28,804 real orbital objects around Earth and uses Machine Learning to predict collision risks between satellites and debris.",
    highlight: null,
  },
  {
    title: "The 3D Globe — Dashboard",
    subtitle: "Step 1 of 5",
    body: "The globe shows 28,804 real orbital objects as colored dots.\n\n🔴 Red = Equatorial orbit (0–30°)\n🟠 Orange = Low inclination (30–60°)\n🟡 Yellow = Medium (60–90°)\n🟢 Green = High (90–120°)\n🔵 Blue = Retrograde (120–180°)\n\n👉 Click any dot on the globe to select a satellite and see its details.",
    highlight: "Dashboard",
  },
  {
    title: "Collision Assessment",
    subtitle: "Step 2 of 5",
    body: "After clicking a satellite on the globe:\n\n1. You will see its orbital parameters — Altitude, Velocity, Inclination, Period\n\n2. Click RUN COLLISION ASSESSMENT to get a real-time ML prediction\n\n3. Our Logistic Regression model will return:\n   • Risk Level — HIGH / MEDIUM / LOW\n   • PC — Probability of Collision\n   • Risk Score\n\nPC above 1×10⁻⁴ means a maneuver is required.",
    highlight: "Dashboard",
  },
  {
    title: "Collisions & Detection Pages",
    subtitle: "Step 3 of 5",
    body: "These pages show 200 conjunction events from our dataset classified by our ML model:\n\n• HIGH RISK — collision probability above 15%\n• MEDIUM RISK — probability 5–15%\n• LOW RISK — probability below 5%\n\nClick DETAILS on any event to see full parameters.\nClick SIMULATE CAM to go to the Maneuvers page.",
    highlight: "Collisions",
  },
  {
    title: "Maneuvers — CAM Simulator",
    subtitle: "Step 4 of 5",
    body: "CAM = Collision Avoidance Maneuver — firing thrusters to avoid collision.\n\n1. Select a conjunction event from the dropdown\n2. Adjust Delta-V (how much thrust to apply)\n   • Higher Delta-V = bigger miss distance = more fuel\n3. Choose direction:\n   • Along-track = most fuel efficient\n   • Radial = changes altitude\n   • Normal = changes inclination\n4. Click RUN CAM SIMULATION\n5. See before/after miss distance and collision probability",
    highlight: "Maneuvers",
  },
  {
    title: "Prediction & Analytics",
    subtitle: "Step 5 of 5",
    body: "PREDICTION PAGE — Input your own conjunction parameters and get real-time ML risk prediction.\n\nTry HIGH RISK values:\n• Miss Distance = 100 km\n• Relative Speed = 14000 m/s\n• Time to TCA = 0.5 days\n\nANALYTICS PAGE — View performance metrics for all 3 ML models:\n• Logistic Regression — 87% accuracy, 99.5% ROC-AUC\n• Linear Regression — R²=0.218\n• LLM Classifier — 91% accuracy",
    highlight: "Analytics",
  },
];

const WelcomeTour = ({ onClose }) => {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      handleDone();
    }
  };

  const handleDone = () => {
    localStorage.setItem(TOUR_KEY, "true");
    onClose?.();
  };

  const handleSkip = () => {
    localStorage.setItem(TOUR_KEY, "true");
    onClose?.();
  };

  const current = steps[step];
  const isLast  = step === steps.length - 1;
  const isFirst = step === 0;

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 9999,
      backgroundColor: "rgba(0,0,0,0.85)",
      backdropFilter: "blur(6px)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Orbitron', sans-serif",
      padding: 16,
    }}>
      <div style={{
        backgroundColor: "#0a0a0a",
        border: "1px solid rgba(255,221,89,0.3)",
        borderRadius: 16,
        padding: 32,
        width: "100%",
        maxWidth: 520,
        boxShadow: "0 0 80px rgba(255,221,89,0.15)",
        position: "relative",
      }}>

        {/* Progress dots */}
        <div style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 24 }}>
          {steps.map((_, i) => (
            <div key={i} style={{
              width: i === step ? 24 : 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: i === step ? "#ffdd59" : i < step ? "rgba(255,221,89,0.4)" : "rgba(255,255,255,0.15)",
              transition: "all 0.3s ease",
            }} />
          ))}
        </div>

        {/* Icon */}
        <div style={{ textAlign: "center", fontSize: 48, marginBottom: 12 }}>
          {current.icon}
        </div>

        {/* Title */}
        <h2 style={{
          color: "#ffdd59", fontSize: 16, fontWeight: 700,
          letterSpacing: "0.08em", textAlign: "center",
          marginBottom: 4, textTransform: "uppercase",
        }}>
          {current.title}
        </h2>

        {/* Subtitle */}
        {current.subtitle && (
          <p style={{
            color: "#6b7280", fontSize: 10, letterSpacing: "0.12em",
            textAlign: "center", marginBottom: 20, textTransform: "uppercase",
          }}>
            {current.subtitle}
          </p>
        )}

        {/* Body */}
        <div style={{
          backgroundColor: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,221,89,0.1)",
          borderRadius: 8,
          padding: 16,
          marginBottom: 24,
          minHeight: 120,
        }}>
          {current.body.split("\n").map((line, i) => (
            <p key={i} style={{
              color: line.startsWith("•") || line.startsWith("🔴") || line.startsWith("🟠") || line.startsWith("🟡") || line.startsWith("🟢") || line.startsWith("🔵") || line.match(/^\d\./)
                ? "#d1d5db"
                : line === ""
                ? undefined
                : "#9ca3af",
              fontSize: line.startsWith("•") || line.match(/^\d\./) ? 12 : 13,
              lineHeight: 1.7,
              marginBottom: line === "" ? 8 : 2,
              paddingLeft: line.startsWith("  ") ? 16 : 0,
            }}>
              {line || "\u00A0"}
            </p>
          ))}
        </div>

        {/* Buttons */}
        <div style={{ display: "flex", gap: 12 }}>
          {!isFirst && (
            <button onClick={() => setStep(step - 1)}
              style={{
                flex: 1, padding: "10px 0",
                background: "transparent",
                border: "1px solid rgba(255,221,89,0.2)",
                color: "#6b7280", borderRadius: 6,
                fontSize: 11, fontWeight: 700,
                letterSpacing: "0.1em", cursor: "pointer",
                fontFamily: "inherit",
              }}>
              ← BACK
            </button>
          )}

          {isFirst && (
            <button onClick={handleSkip}
              style={{
                flex: 1, padding: "10px 0",
                background: "transparent",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "#6b7280", borderRadius: 6,
                fontSize: 11, fontWeight: 700,
                letterSpacing: "0.1em", cursor: "pointer",
                fontFamily: "inherit",
              }}>
              SKIP TOUR
            </button>
          )}

          <button onClick={handleNext}
            style={{
              flex: 2, padding: "10px 0",
              backgroundColor: "#ffdd59",
              border: "none", color: "#000",
              borderRadius: 6, fontSize: 11,
              fontWeight: 700, letterSpacing: "0.1em",
              cursor: "pointer", fontFamily: "inherit",
              boxShadow: "0 0 20px rgba(255,221,89,0.4)",
            }}>
            {isLast ? "GET STARTED" : "NEXT →"}
          </button>
        </div>

        {/* Step counter */}
        <p style={{
          textAlign: "center", color: "#4b5563",
          fontSize: 10, marginTop: 16,
          letterSpacing: "0.1em",
        }}>
          {step + 1} of {steps.length}
        </p>
      </div>
    </div>
  );
};

// Hook to check if tour should show
export const useTour = () => {
  const [showTour, setShowTour] = useState(false);

  useEffect(() => {
    const done = localStorage.getItem(TOUR_KEY);
    if (!done) {
      setTimeout(() => setShowTour(true), 1000);
    }
  }, []);

  const resetTour = () => {
    localStorage.removeItem(TOUR_KEY);
    setShowTour(true);
  };

  return { showTour, setShowTour, resetTour };
};

export default WelcomeTour;