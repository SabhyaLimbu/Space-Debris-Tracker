import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const TOUR_KEY = "spacetracker_tour_done";

const steps = [
  {
    title: (
      <>
        Welcome to{" "}
        <span style={{ fontStyle: "italic", opacity: 0.82 }}>
          Space Debris Tracker
        </span>
      </>
    ),
    subtitle: "Orbital Monitoring Interface",
    body:
      "This platform monitors 28,804 real orbital objects around Earth and uses Machine Learning models to predict collision risks between satellites and debris.",
  },

  {
    title: (
      <>
        Orbital{" "}
        <span style={{ fontStyle: "italic", opacity: 0.82 }}>
          Dashboard
        </span>
      </>
    ),
    subtitle: "Step 1 of 5",
    body:
      "The 3D globe visualizes live orbital objects around Earth.\n\nRed = Equatorial orbit\nOrange = Low inclination\nYellow = Medium inclination\nGreen = High inclination\nBlue = Retrograde orbit\n\nSelect any object directly from the globe to inspect orbital parameters and collision risk.",
  },

  {
    title: (
      <>
        Collision{" "}
        <span style={{ fontStyle: "italic", opacity: 0.82 }}>
          Assessment
        </span>
      </>
    ),
    subtitle: "Step 2 of 5",
    body:
      "After selecting an object:\n\n1. Review orbital parameters including altitude, velocity, inclination, and orbital period.\n\n2. Run a real-time ML collision assessment.\n\n3. The system returns:\n• Risk Level\n• Probability of Collision\n• Risk Score",
  },

  {
    title: (
      <>
        Collision{" "}
        <span style={{ fontStyle: "italic", opacity: 0.82 }}>
          Events
        </span>
      </>
    ),
    subtitle: "Step 3 of 5",
    body:
      "The collision section displays conjunction events classified by the ML model.\n\n• HIGH RISK\n• MEDIUM RISK\n• LOW RISK\n\nEach event includes detailed orbital parameters and maneuver simulation access.",
  },

  {
    title: (
      <>
        CAM{" "}
        <span style={{ fontStyle: "italic", opacity: 0.82 }}>
          Simulation
        </span>
      </>
    ),
    subtitle: "Step 4 of 5",
    body:
      "CAM = Collision Avoidance Maneuver.\n\nAdjust Delta-V values and maneuver direction to simulate orbital corrections.\n\n• Along-track\n• Radial\n• Normal",
  },

  {
    title: (
      <>
        Analytics &{" "}
        <span style={{ fontStyle: "italic", opacity: 0.82 }}>
          Prediction
        </span>
      </>
    ),
    subtitle: "Step 5 of 5",
    body:
      "The analytics interface displays model performance metrics and real-time conjunction prediction tools.\n\nIncluded models:\n• Logistic Regression\n• Linear Regression\n• LLM Classifier",
  },
];

const WelcomeTour = ({ onClose }) => {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();

  const current = steps[step];
  const isLast = step === steps.length - 1;
  const isFirst = step === 0;

  const handleNext = () => {
    if (!isLast) {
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

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,

        backgroundColor: "rgba(0,0,0,0.82)",

        backdropFilter: "blur(4px)",

        display: "flex",
        alignItems: "center",
        justifyContent: "center",

        padding: 20,

        fontFamily: "'Jost', sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 620,

          backgroundColor: "#050505",

          border: "1px solid rgba(255,190,60,0.12)",

          borderRadius: 2,

          padding: 40,

          position: "relative",

          boxShadow: "0 0 30px rgba(255,190,60,0.04)",
        }}
      >
        {/* Progress */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 6,
            marginBottom: 36,
          }}
        >
          {steps.map((_, i) => (
            <div
              key={i}
              style={{
                width: i === step ? 28 : 6,
                height: 6,

                backgroundColor:
                  i === step
                    ? "rgba(255,190,60,0.82)"
                    : i < step
                    ? "rgba(255,190,60,0.35)"
                    : "rgba(255,255,255,0.08)",

                transition: "all 0.3s ease",
              }}
            />
          ))}
        </div>

        {/* Title */}
        <h2
          style={{
            fontFamily: "'Cormorant Garamond', serif",

            fontSize: 52,

            fontWeight: 300,

            lineHeight: 1.02,

            letterSpacing: "-0.03em",

            color: "rgba(255,255,255,0.96)",

            textAlign: "center",

            marginBottom: 14,
          }}
        >
          {current.title}
        </h2>

        {/* Subtitle */}
        <p
          style={{
            fontFamily: "'Jost', sans-serif",

            fontSize: 9,

            fontWeight: 300,

            letterSpacing: "0.24em",

            textTransform: "uppercase",

            textAlign: "center",

            color: "rgba(255,255,255,0.32)",

            marginBottom: 34,
          }}
        >
          {current.subtitle}
        </p>

        {/* Body */}
        <div
          style={{
            backgroundColor: "rgba(255,255,255,0.015)",

            border: "1px solid rgba(255,255,255,0.05)",

            borderRadius: 2,

            padding: 24,

            marginBottom: 32,

            minHeight: 220,
          }}
        >
          {current.body.split("\n").map((line, i) => (
            <p
              key={i}
              style={{
                fontFamily: "'Jost', sans-serif",

                fontWeight: 300,

                fontSize:
                  line.startsWith("•") || line.match(/^\d\./)
                    ? 13
                    : 14,

                lineHeight: 2,

                letterSpacing: "0.02em",

                color:
                  line.startsWith("•") || line.match(/^\d\./)
                    ? "rgba(255,255,255,0.82)"
                    : "rgba(255,255,255,0.56)",

                marginBottom: line === "" ? 12 : 4,
              }}
            >
              {line || "\u00A0"}
            </p>
          ))}
        </div>

        {/* Buttons */}
        <div
          style={{
            display: "flex",
            gap: 14,
          }}
        >
          <button
            onClick={isFirst ? handleSkip : () => setStep(step - 1)}
            style={{
              flex: 1,

              height: 44,

              background: "transparent",

              border: "1px solid rgba(255,190,60,0.14)",

              color: "rgba(255,255,255,0.74)",

              fontFamily: "'Jost', sans-serif",

              fontSize: 10,

              fontWeight: 400,

              letterSpacing: "0.18em",

              textTransform: "uppercase",

              cursor: "pointer",

              borderRadius: 2,

              transition: "all 0.22s ease",
            }}
          >
            {isFirst ? "Skip Tour" : "Back"}
          </button>

          <button
            onClick={handleNext}
            style={{
              flex: 1,

              height: 44,

              background: "rgba(255,190,60,0.05)",

              border: "1px solid rgba(255,190,60,0.18)",

              color: "rgba(255,255,255,0.92)",

              fontFamily: "'Jost', sans-serif",

              fontSize: 10,

              fontWeight: 400,

              letterSpacing: "0.18em",

              textTransform: "uppercase",

              cursor: "pointer",

              borderRadius: 2,

              boxShadow: "0 0 14px rgba(255,190,60,0.05)",

              transition: "all 0.22s ease",
            }}
          >
            {isLast ? "Get Started" : "Next"}
          </button>
        </div>

        {/* Counter */}
        <p
          style={{
            textAlign: "center",

            marginTop: 22,

            fontFamily: "'Jost', sans-serif",

            fontSize: 9,

            fontWeight: 300,

            letterSpacing: "0.18em",

            textTransform: "uppercase",

            color: "rgba(255,255,255,0.22)",
          }}
        >
          {step + 1} / {steps.length}
        </p>
      </div>
    </div>
  );
};

// Hook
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

  return {
    showTour,
    setShowTour,
    resetTour,
  };
};

export default WelcomeTour;