import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// ── Data ──────────────────────────────────────────────────────────────────────

const SECTIONS = [
  {
    id: "overview",
    icon: "🌐",
    label: "Overview",
    title: "System Overview",
    color: "#ffdd59",
    content: [
      {
        heading: "What is Space Debris Tracker?",
        text: "Space Debris Tracker is an AI-powered orbital monitoring platform that tracks 28,804 real objects in Earth's orbit using data from Space-Track.org. It uses Machine Learning models to predict collision risks between satellites and debris in real time.",
      },
      {
        heading: "What data does it use?",
        text: "The system uses two datasets — a TLE (Two-Line Element) catalog of 28,804 orbital objects for visualization, and a conjunction dataset of 162,634 close approach events for ML training and collision prediction.",
      },
      {
        heading: "Who is it for?",
        text: "Students, researchers, educators, and space enthusiasts who want to explore orbital debris, understand collision risks, and learn about space sustainability through interactive tools.",
      },
      {
        heading: "How do I get started?",
        text: "Register or log in using your email or Google account. Once logged in you will be taken to the Dashboard where you can explore the live globe, track satellites, and run collision assessments.",
      },
    ],
  },
  {
    id: "dashboard",
    icon: "🌍",
    label: "Dashboard",
    title: "Dashboard — 3D Globe",
    color: "#60a5fa",
    content: [
      {
        heading: "What does the globe show?",
        text: "The globe displays 28,804 real orbital objects as colored dots in their actual orbital positions, updated every 2 seconds using TLE propagation via the satellite.js library.",
      },
      {
        heading: "What do the colors mean?",
        text: "Dots are colored by orbital inclination:\n• Red — Equatorial orbit (0–30°)\n• Orange — Low inclination (30–60°)\n• Yellow — Medium inclination (60–90°)\n• Green — High inclination (90–120°)\n• Blue — Retrograde orbit (120–180°)",
      },
      {
        heading: "How do I select a satellite?",
        text: "Click any dot on the globe to select it. The satellite name and NORAD ID will appear as a label. A dashed orbit trail will show its full 90-minute orbital path. The left sidebar will display its full parameters.",
      },
      {
        heading: "What are the orbital parameters shown?",
        text: "After selecting a satellite you will see:\n• Altitude (km) — height above Earth\n• Velocity (km/s) — orbital speed\n• Inclination (°) — orbit tilt\n• Period (min) — time for one full orbit\n• Object type — Satellite, Debris, Rocket Body\n• Risk level — HIGH / MEDIUM / LOW",
      },
      {
        heading: "How do I run a Collision Assessment?",
        text: "After selecting a satellite, click RUN COLLISION ASSESSMENT in the sidebar. Our Logistic Regression model will compute the risk level, collision probability (PC), and risk score based on the satellite's orbital parameters.",
      },
      {
        heading: "What do the filters do?",
        text: "The left sidebar has filters for object type — Active Satellites, Debris, Rocket Bodies, and Unknown. Toggle any combination to show or hide those object types on the globe. You can also search by name or NORAD ID.",
      },
      {
        heading: "What does the toolbar do?",
        text: "The bottom toolbar controls the globe view — reset camera, toggle atmosphere, toggle stars, switch projections, adjust visual settings, and shows the current FPS. Use + and − buttons on the right to zoom in and out.",
      },
    ],
  },
  {
    id: "objects",
    icon: "🛰️",
    label: "Objects",
    title: "Objects — Catalog Browser",
    color: "#a78bfa",
    content: [
      {
        heading: "What is the Objects page?",
        text: "The Objects page is a searchable, filterable catalog of all 28,804 tracked orbital objects from the Space-Track catalog. You can browse, search, filter, and track individual objects.",
      },
      {
        heading: "How do I search for a satellite?",
        text: "Use the search bar at the top to search by satellite name or NORAD ID. Results update in real time as you type.",
      },
      {
        heading: "What filters are available?",
        text: "Filter by object type — Satellite, Debris, Rocket Body, Unknown. Filter by risk level — HIGH, MEDIUM, LOW. Combine filters to narrow down results.",
      },
      {
        heading: "What is the MY TRACKED tab?",
        text: "The MY TRACKED tab shows satellites you have added to your personal tracking list. Click the track button on any satellite card to add it to your list for quick access.",
      },
      {
        heading: "What information is shown for each object?",
        text: "Each object card shows the satellite name, NORAD ID, object type badge, risk level, altitude, inclination, and launch epoch. Click VIEW DETAILS to see full orbital parameters.",
      },
    ],
  },
  {
    id: "collisions",
    icon: "⚠️",
    label: "Collisions",
    title: "Collisions — Risk Alerts",
    color: "#ef4444",
    content: [
      {
        heading: "What does the Collisions page show?",
        text: "The Collisions page displays 200 conjunction events from our dataset, each classified by our Logistic Regression model into HIGH, MEDIUM, or LOW risk categories.",
      },
      {
        heading: "What is a conjunction event?",
        text: "A conjunction event is when two orbital objects pass close to each other. The miss distance, relative speed, and other parameters determine how dangerous it is. Events with miss distance below 50 km are flagged as potential collisions.",
      },
      {
        heading: "What do the risk levels mean?",
        text: "Risk levels are based on collision probability (PC):\n• HIGH — PC above 15% or miss distance very small\n• MEDIUM — PC between 5% and 15%\n• LOW — PC below 5%\n\nThe internationally accepted threshold requiring a maneuver is PC ≥ 1×10⁻⁴ (1 in 10,000).",
      },
      {
        heading: "What is PC — Probability of Collision?",
        text: "PC is the mathematical probability that two objects will actually collide. It is computed using miss distance, relative velocity, and covariance matrices. NASA and ESA use 1×10⁻⁴ as the threshold above which a Collision Avoidance Maneuver (CAM) is required.",
      },
      {
        heading: "What is TCA?",
        text: "TCA stands for Time of Closest Approach — the moment when the two objects will be at their minimum distance from each other. It is measured in days from the current time.",
      },
      {
        heading: "What does DETAILS show?",
        text: "Clicking DETAILS on an event shows the full conjunction parameters — Miss Distance, Relative Speed, TCA, Collision Probability, Risk Level, Mahalanobis Distance, and all 16 input features used by the ML model.",
      },
      {
        heading: "What does SIMULATE CAM do?",
        text: "SIMULATE CAM takes you to the Maneuvers page with the selected conjunction event pre-loaded, allowing you to simulate a Collision Avoidance Maneuver for that specific event.",
      },
    ],
  },
  {
    id: "maneuvers",
    icon: "🚀",
    label: "Maneuvers",
    title: "Maneuvers — CAM Simulator",
    color: "#f59e0b",
    content: [
      {
        heading: "What is a CAM?",
        text: "CAM stands for Collision Avoidance Maneuver — a thruster burn performed days before a predicted conjunction to change the satellite's orbit and increase the miss distance to a safe level.",
      },
      {
        heading: "How do I run a simulation?",
        text: "1. Select a conjunction event from the dropdown\n2. Set the Delta-V value (thruster power in m/s)\n3. Choose the maneuver direction\n4. Click RUN CAM SIMULATION\n5. View the before and after miss distance comparison",
      },
      {
        heading: "What is Delta-V?",
        text: "Delta-V (ΔV) is the change in velocity applied by the thruster burn. Higher Delta-V means a larger orbit change and greater miss distance increase — but also more fuel consumption. Typical values range from 0.1 to 10 m/s.",
      },
      {
        heading: "What are the maneuver directions?",
        text: "• Along-track — fires in the direction of travel. Most fuel-efficient for changing orbital phase. Used in most real-world CAMs.\n• Radial — fires toward or away from Earth. Changes orbital altitude.\n• Normal — fires perpendicular to orbital plane. Changes inclination.",
      },
      {
        heading: "How is the new miss distance calculated?",
        text: "The simulation uses a simplified formula: new_miss_distance = original_miss_distance × (1 + delta_v × 18). This is an educational approximation. Real CAM calculations use full numerical orbit propagation.",
      },
      {
        heading: "What is a safe miss distance?",
        text: "Generally a miss distance above 5 km is considered safe. ESA and NASA recommend maneuvers when PC exceeds 1×10⁻⁴ regardless of miss distance.",
      },
    ],
  },
  {
    id: "prediction",
    icon: "🤖",
    label: "Prediction",
    title: "Prediction — ML Risk Tool",
    color: "#22c55e",
    content: [
      {
        heading: "What is the Prediction page?",
        text: "The Prediction page lets you enter your own conjunction parameters and get an instant ML-powered risk assessment from our trained Logistic Regression model.",
      },
      {
        heading: "What inputs are required?",
        text: "The three most important inputs are:\n• Miss Distance (km) — how close the objects will pass\n• Relative Speed (m/s) — how fast they approach each other\n• Time to TCA (days) — how long until closest approach\n\nThe model uses 16 features total but these three are the most impactful.",
      },
      {
        heading: "What values give HIGH RISK?",
        text: "Try these values for a HIGH RISK result:\n• Miss Distance = 100 km\n• Relative Speed = 14,000 m/s\n• Time to TCA = 0.5 days\n\nThe model will return HIGH risk with a collision probability above 15%.",
      },
      {
        heading: "What values give LOW RISK?",
        text: "Try these values for a LOW RISK result:\n• Miss Distance = 5,000 km\n• Relative Speed = 1,000 m/s\n• Time to TCA = 5 days\n\nThe model will return LOW risk with a very small collision probability.",
      },
      {
        heading: "What model is used?",
        text: "The prediction uses our trained Logistic Regression model with SMOTE balancing, achieving 99.5% ROC-AUC on 162,634 conjunction events. The model was trained specifically to handle the severe class imbalance in real-world collision data.",
      },
    ],
  },
  {
    id: "analytics",
    icon: "📊",
    label: "Analytics",
    title: "Analytics — Model Performance",
    color: "#00E5FF",
    content: [
      {
        heading: "What does the Analytics page show?",
        text: "The Analytics page displays performance metrics for all three ML models used in the system — Logistic Regression, Linear Regression, and the LLM Classifier — along with charts comparing their performance.",
      },
      {
        heading: "What is Logistic Regression used for?",
        text: "Logistic Regression is the primary model. It classifies conjunction events as collision or no collision (binary classification). It achieves 99.5% ROC-AUC and 72% Recall after SMOTE balancing on 162,634 events.",
      },
      {
        heading: "What is Linear Regression used for?",
        text: "Linear Regression predicts the continuous miss distance value for a conjunction event. It achieves R² = 0.218 and RMSE = 8.71 km. The lower R² is expected because miss distance depends on complex orbital mechanics.",
      },
      {
        heading: "What is the LLM Classifier?",
        text: "The LLM Classifier uses Mistral-7B via HuggingFace API for zero-shot collision classification. It achieves 91% accuracy on 15 test samples. It serves as a comparison baseline against our trained Logistic Regression model.",
      },
      {
        heading: "Why is Accuracy misleading here?",
        text: "Our test set has only 11 actual collision events out of 32,525 total. A model predicting everything as SAFE would get 99.9% accuracy but be useless. This is why we use ROC-AUC (99.5%) and Recall (72%) as our primary metrics.",
      },
      {
        heading: "What is SMOTE?",
        text: "SMOTE (Synthetic Minority Over-sampling Technique) generates synthetic collision samples to balance the severely imbalanced dataset — only 56 collisions in 162,623 safe events. After SMOTE, Recall improved from 44% to 72%.",
      },
      {
        heading: "What is ROC-AUC?",
        text: "ROC-AUC measures how well the model distinguishes between collision and no-collision events regardless of class imbalance. A score of 99.5% means the model is nearly perfect at ranking dangerous events above safe ones.",
      },
    ],
  },
  {
    id: "detection",
    icon: "🔍",
    label: "Detection",
    title: "Detection — Historical Classification",
    color: "#34d399",
    content: [
      {
        heading: "What is the Detection page?",
        text: "The Detection page shows 200 historical conjunction events from our dataset, each classified by our Logistic Regression model. It demonstrates how the ML model performs on real historical data.",
      },
      {
        heading: "Is this real-time detection?",
        text: "No — the Detection page shows historical classification of 200 events from our conjunction dataset, not live incoming events. It demonstrates the model's classification capability on real orbital data.",
      },
      {
        heading: "What is the detection accuracy?",
        text: "The model achieves 97.16% accuracy on the displayed events. It correctly identifies HIGH and MEDIUM risk events that require attention while filtering out the majority of LOW risk safe events.",
      },
      {
        heading: "How is Detection different from Collisions?",
        text: "Both pages show conjunction events. Detection focuses on the ML classification result and model performance. Collisions focuses on the risk alert and maneuver recommendation. Detection is model-centric; Collisions is action-centric.",
      },
    ],
  },
  {
    id: "comparison",
    icon: "⚖️",
    label: "Comparison",
    title: "Comparison — Side by Side",
    color: "#fb923c",
    content: [
      {
        heading: "What is the Comparison page?",
        text: "The Comparison page allows you to select two conjunction events and compare their full parameter sets side by side — miss distance, speed, collision probability, risk level, and all orbital features.",
      },
      {
        heading: "How do I use it?",
        text: "Select Event 1 from the left dropdown and Event 2 from the right dropdown. The comparison table will show all parameters for both events side by side with color coding to highlight which event has higher risk.",
      },
      {
        heading: "What is it useful for?",
        text: "Comparison helps you understand what makes one conjunction more dangerous than another. For example, comparing a HIGH risk and LOW risk event shows that miss distance and relative speed are the most critical factors.",
      },
    ],
  },
  {
    id: "reports",
    icon: "📄",
    label: "Reports",
    title: "Reports — PDF Generator",
    color: "#9B59B6",
    content: [
      {
        heading: "What does the Reports page do?",
        text: "The Reports page generates downloadable PDF reports summarizing conjunction events, ML model performance metrics, and risk assessments.",
      },
      {
        heading: "What is included in a report?",
        text: "A generated report includes:\n• Summary of HIGH and MEDIUM risk events\n• ML model performance metrics\n• Collision probability distribution\n• Dataset statistics\n• Risk level breakdown\n• Recommended actions",
      },
      {
        heading: "How do I generate a report?",
        text: "Click GENERATE REPORT on the Reports page. The system will compile the latest data and produce a downloadable PDF. The report can be shared with educators, researchers, or used for academic purposes.",
      },
    ],
  },
  {
    id: "awareness",
    icon: "🌌",
    label: "Awareness",
    title: "Awareness Module",
    color: "#f97316",
    content: [
      {
        heading: "What is the Awareness Module?",
        text: "The Awareness Module is an educational section that explains the space debris problem through cinematic animations, interactive simulations, real data visualizations, and global policy information.",
      },
      {
        heading: "What sections does it cover?",
        text: "The module has 9 sections:\n• Hero — introduction to the problem\n• Scale — animated stat counters with real data\n• Kessler Syndrome — chain reaction simulation\n• Orbital Zones — LEO, MEO, GEO, HEO explained\n• Debris Cloud — full-width particle visualization\n• Detection — radar animation + ML metrics\n• Mitigation — 4 key strategies\n• Global Guidelines — ESA, NASA, COPUOS, IADC\n• CTA — call to action",
      },
      {
        heading: "What are the sub-pages?",
        text: "• Monitoring — satellite tracker canvas, debris growth charts, orbit distribution\n• Debris Map — debris field visualization, collision animation, historical events\n• Risk Center — radar animation, risk gauge, PC trend charts, feature importance",
      },
      {
        heading: "What is the Kessler Syndrome?",
        text: "Kessler Syndrome is a cascade effect where one collision creates debris that causes more collisions, creating exponentially more debris until an entire orbital zone becomes unusable. First theorized by NASA scientist Donald Kessler in 1978.",
      },
    ],
  },
  {
    id: "account",
    icon: "👤",
    label: "Account",
    title: "Account & Profile",
    color: "#ec4899",
    content: [
      {
        heading: "How do I register?",
        text: "Click REGISTER on the homepage navbar. Enter your username, email, and password. Passwords must be at least 8 characters. After registration you can log in immediately.",
      },
      {
        heading: "Can I sign in with Google?",
        text: "Yes — click SIGN UP WITH GOOGLE or CONTINUE WITH GOOGLE on the register or login modal. Your Google account email will be used to create or access your account automatically.",
      },
      {
        heading: "What if I forget my password?",
        text: "Click FORGOT PASSWORD on the login modal. Enter your registered email address. A 6-digit OTP will be sent to your email. Enter the OTP to verify, then set a new password. OTPs expire after 5 minutes.",
      },
      {
        heading: "How do I change my password?",
        text: "Go to your Profile page from the navbar. Find the Change Password section. Enter your current password and your new password (minimum 8 characters) and click UPDATE PASSWORD.",
      },
      {
        heading: "What is the Profile page?",
        text: "The Profile page shows your account information — username, email, and join date. You can update your profile details and change your password from this page.",
      },
      {
        heading: "How do I log out?",
        text: "Click LOGOUT in the top navigation bar. Your session will be cleared and you will be returned to the homepage.",
      },
    ],
  },
];

const FAQ = [
  { q: "Why does the globe take time to load?", a: "The globe loads 28,804 real satellites from our Django backend. This typically takes 10–30 seconds depending on your connection speed. A loading screen is shown during this time." },
  { q: "Why does the prediction give different results each time?", a: "The ML model is deterministic — same inputs always give the same output. If results appear different, check that all input fields have values. Empty fields default to 0 which changes the prediction." },
  { q: "What does PC = 1×10⁻⁴ mean?", a: "PC stands for Probability of Collision. 1×10⁻⁴ means a 1 in 10,000 chance of collision. This is the international standard threshold used by NASA and ESA — above this value a Collision Avoidance Maneuver is required." },
  { q: "Why is the Analytics page showing 0 for HIGH and MEDIUM risk?", a: "The analytics stats show the full 162,634 event dataset distribution. The model thresholds are calibrated differently for the full dataset vs the 200 displayed events. The actual distribution is 14,743 HIGH, 3,176 MEDIUM, and 144,715 LOW risk events." },
  { q: "Is the data real or simulated?", a: "The satellite positions are real — computed from actual TLE data from Space-Track.org. The conjunction events are from a real Space-Track conjunction dataset. The CAM simulation uses a simplified educational formula, not full orbital mechanics." },
  { q: "Why does the Cesium globe sometimes show a loading spinner?", a: "The globe loads satellite imagery tiles from Cesium Ion servers. On slower connections some tiles may load slowly. The spinning indicator means tiles are still loading — the globe is fully functional." },
  { q: "What does the RECENT OBJECTS list show?", a: "The Recent Objects list in the Dashboard sidebar shows the last 5,000 satellites loaded from the API. Scroll down to browse them or use the search and filter options to find specific objects." },
  { q: "Can I use this on mobile?", a: "The platform is designed for desktop use. Most features work on large tablets but the 3D globe and analytics charts are best experienced on a desktop or laptop with a modern browser." },
];

// ── Component ─────────────────────────────────────────────────────────────────

export default function HelpPage() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("overview");
  const [openFaq, setOpenFaq] = useState(null);
  const [search, setSearch] = useState("");

  const current = SECTIONS.find(s => s.id === activeSection);

  const filteredContent = search.trim()
    ? current?.content.filter(
        c =>
          c.heading.toLowerCase().includes(search.toLowerCase()) ||
          c.text.toLowerCase().includes(search.toLowerCase())
      )
    : current?.content;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeSection]);

  return (
    <div style={{
      backgroundColor: "#000",
      color: "#fff",
      minHeight: "100vh",
      fontFamily: "'Inter', 'Helvetica Neue', sans-serif",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #000; }
        ::-webkit-scrollbar-thumb { background: rgba(255,221,89,0.3); border-radius: 2px; }
        @keyframes fadeIn { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        .content-animate { animation: fadeIn 0.4s ease both; }
        @media (max-width: 768px) {
          .help-layout { flex-direction: column !important; }
          .help-sidebar { width: 100% !important; position: relative !important; height: auto !important; border-right: none !important; border-bottom: 1px solid rgba(255,221,89,0.1) !important; flex-direction: row !important; flex-wrap: wrap !important; gap: 8px !important; padding: 16px !important; }
          .help-main { padding: 24px 16px !important; }
        }
      `}</style>

      {/* ── Top bar ── */}
      <div style={{
        borderBottom: "1px solid rgba(255,221,89,0.12)",
        padding: "16px 32px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "rgba(0,0,0,0.9)",
        backdropFilter: "blur(12px)",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <button onClick={() => navigate(-1)}
            style={{ background: "transparent", border: "1px solid rgba(255,221,89,0.2)", color: "#ffdd59", borderRadius: 6, padding: "7px 14px", fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", cursor: "pointer", fontFamily: "inherit" }}>
            ← BACK
          </button>
          <div>
            <div style={{ fontFamily: "'Orbitron', sans-serif", color: "#ffdd59", fontSize: 13, fontWeight: 900, letterSpacing: "0.15em" }}>
              SPACE DEBRIS TRACKER
            </div>
            <div style={{ color: "#4b5563", fontSize: 9, letterSpacing: "0.2em", fontFamily: "'Orbitron', sans-serif" }}>
              HELP CENTER
            </div>
          </div>
        </div>
        <button onClick={() => navigate("/tracking")}
          style={{ background: "linear-gradient(135deg,#ffdd59,#f59e0b)", color: "#000", border: "none", borderRadius: 6, padding: "8px 18px", fontSize: 10, fontWeight: 900, letterSpacing: "0.1em", cursor: "pointer", fontFamily: "'Orbitron', sans-serif" }}>
          OPEN TRACKER
        </button>
      </div>

      {/* ── Layout ── */}
      <div className="help-layout" style={{ display: "flex", minHeight: "calc(100vh - 60px)" }}>

        {/* ── Sidebar ── */}
        <div className="help-sidebar" style={{
          width: 220,
          borderRight: "1px solid rgba(255,221,89,0.08)",
          padding: "24px 0",
          position: "sticky",
          top: 60,
          height: "calc(100vh - 60px)",
          overflowY: "auto",
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}>
          <div style={{ padding: "0 16px 12px", color: "#374151", fontSize: 9, letterSpacing: "0.2em", fontFamily: "'Orbitron', sans-serif", fontWeight: 700 }}>
            SECTIONS
          </div>

          {SECTIONS.map(s => (
            <button key={s.id} onClick={() => { setActiveSection(s.id); setSearch(""); }}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "10px 16px",
                background: activeSection === s.id
                  ? `linear-gradient(to right, ${s.color}15, transparent)`
                  : "transparent",
                border: "none",
                borderLeft: activeSection === s.id ? `2px solid ${s.color}` : "2px solid transparent",
                color: activeSection === s.id ? s.color : "#6b7280",
                fontSize: 11, fontWeight: activeSection === s.id ? 700 : 500,
                letterSpacing: "0.04em",
                cursor: "pointer",
                fontFamily: "'Inter', sans-serif",
                textAlign: "left",
                width: "100%",
                transition: "all 0.2s",
              }}>
              <span style={{ fontSize: 14 }}>{s.icon}</span>
              {s.label}
            </button>
          ))}

          <div style={{ margin: "12px 16px 4px", height: 1, background: "rgba(255,255,255,0.05)" }} />

          <button onClick={() => { setActiveSection("faq"); setSearch(""); }}
            style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "10px 16px",
              background: activeSection === "faq" ? "rgba(255,221,89,0.08)" : "transparent",
              border: "none",
              borderLeft: activeSection === "faq" ? "2px solid #ffdd59" : "2px solid transparent",
              color: activeSection === "faq" ? "#ffdd59" : "#6b7280",
              fontSize: 11, fontWeight: activeSection === "faq" ? 700 : 500,
              cursor: "pointer",
              fontFamily: "'Inter', sans-serif",
              textAlign: "left", width: "100%",
            }}>
            <span style={{ fontSize: 14 }}>❓</span> FAQ
          </button>
        </div>

        {/* ── Main content ── */}
        <div className="help-main" style={{ flex: 1, padding: "40px 48px", maxWidth: 900, overflowY: "auto" }}>

          {activeSection === "faq" ? (
            <div className="content-animate" key="faq">
              <div style={{ marginBottom: 32 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                  <span style={{ fontSize: 28 }}>❓</span>
                  <h1 style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 22, fontWeight: 900, color: "#ffdd59", letterSpacing: "0.06em" }}>
                    Frequently Asked Questions
                  </h1>
                </div>
                <p style={{ color: "#6b7280", fontSize: 14, lineHeight: 1.7 }}>
                  Common questions about the Space Debris Tracker system.
                </p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {FAQ.map((item, i) => (
                  <div key={i}
                    style={{
                      border: `1px solid ${openFaq === i ? "rgba(255,221,89,0.3)" : "rgba(255,255,255,0.07)"}`,
                      borderRadius: 12,
                      overflow: "hidden",
                      transition: "border-color 0.2s",
                    }}>
                    <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      style={{
                        width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center",
                        padding: "16px 20px",
                        background: openFaq === i ? "rgba(255,221,89,0.05)" : "rgba(255,255,255,0.02)",
                        border: "none", cursor: "pointer",
                        color: openFaq === i ? "#ffdd59" : "#e4e4e7",
                        fontSize: 13, fontWeight: 600,
                        fontFamily: "'Inter', sans-serif",
                        textAlign: "left", gap: 16,
                      }}>
                      <span>{item.q}</span>
                      <span style={{ fontSize: 16, flexShrink: 0, color: "#ffdd59", opacity: openFaq === i ? 1 : 0.4 }}>
                        {openFaq === i ? "−" : "+"}
                      </span>
                    </button>
                    {openFaq === i && (
                      <div style={{ padding: "0 20px 16px", background: "rgba(255,221,89,0.02)" }}>
                        <p style={{ color: "#9ca3af", fontSize: 13, lineHeight: 1.8 }}>{item.a}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

          ) : current ? (
            <div className="content-animate" key={activeSection}>

              {/* Section header */}
              <div style={{ marginBottom: 32, paddingBottom: 24, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 12,
                    background: `${current.color}18`,
                    border: `1px solid ${current.color}40`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 22, flexShrink: 0,
                  }}>
                    {current.icon}
                  </div>
                  <div>
                    <h1 style={{
                      fontFamily: "'Orbitron', sans-serif",
                      fontSize: 20, fontWeight: 900,
                      color: current.color, letterSpacing: "0.06em",
                      marginBottom: 4,
                    }}>
                      {current.title}
                    </h1>
                    <p style={{ color: "#4b5563", fontSize: 11, letterSpacing: "0.1em", fontFamily: "'Orbitron', sans-serif" }}>
                      {current.content.length} TOPICS
                    </p>
                  </div>
                </div>

                {/* Search within section */}
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder={`Search in ${current.label}...`}
                  style={{
                    width: "100%", padding: "10px 16px",
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 8, color: "#fff",
                    fontSize: 13, fontFamily: "'Inter', sans-serif",
                    outline: "none",
                  }}
                />
              </div>

              {/* Content cards */}
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {filteredContent?.length === 0 && (
                  <p style={{ color: "#4b5563", fontSize: 13, textAlign: "center", padding: "40px 0" }}>
                    No results found for "{search}"
                  </p>
                )}

                {filteredContent?.map((item, i) => (
                  <div key={i} style={{
                    background: "linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0) 100%)",
                    border: `1px solid rgba(255,255,255,0.07)`,
                    borderRadius: 14,
                    padding: "22px 24px",
                    transition: "border-color 0.2s, transform 0.2s",
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = `${current.color}30`;
                    e.currentTarget.style.transform = "translateX(4px)";
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)";
                    e.currentTarget.style.transform = "translateX(0)";
                  }}>
                    {/* Heading */}
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                      <div style={{ width: 4, height: 18, borderRadius: 2, background: current.color, flexShrink: 0 }} />
                      <h3 style={{
                        fontSize: 14, fontWeight: 700,
                        color: "#e4e4e7", letterSpacing: "0.02em",
                      }}>
                        {item.heading}
                      </h3>
                    </div>

                    {/* Text — handle line breaks and bullet points */}
                    <div style={{ paddingLeft: 14 }}>
                      {item.text.split("\n").map((line, li) => (
                        <p key={li} style={{
                          color: line.startsWith("•") ? "#d1d5db" : "#9ca3af",
                          fontSize: 13,
                          lineHeight: 1.85,
                          marginBottom: line === "" ? 8 : 0,
                          paddingLeft: line.startsWith("•") ? 8 : 0,
                          fontWeight: line.startsWith("•") ? 400 : 400,
                        }}>
                          {line || "\u00A0"}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick navigation to other sections */}
              <div style={{ marginTop: 48, paddingTop: 24, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                <p style={{ color: "#374151", fontSize: 10, letterSpacing: "0.2em", marginBottom: 16, fontFamily: "'Orbitron', sans-serif" }}>
                  OTHER SECTIONS
                </p>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {SECTIONS.filter(s => s.id !== activeSection).map(s => (
                    <button key={s.id} onClick={() => { setActiveSection(s.id); setSearch(""); }}
                      style={{
                        background: `${s.color}10`,
                        border: `1px solid ${s.color}25`,
                        color: s.color,
                        borderRadius: 8, padding: "7px 14px",
                        fontSize: 11, fontWeight: 600,
                        cursor: "pointer", fontFamily: "'Inter', sans-serif",
                        transition: "all 0.2s",
                        display: "flex", alignItems: "center", gap: 6,
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = `${s.color}20`; e.currentTarget.style.transform = "translateY(-2px)"; }}
                      onMouseLeave={e => { e.currentTarget.style.background = `${s.color}10`; e.currentTarget.style.transform = "translateY(0)"; }}>
                      {s.icon} {s.label}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}