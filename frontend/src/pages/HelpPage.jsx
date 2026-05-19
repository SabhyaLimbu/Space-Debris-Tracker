import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// ── Data ──────────────────────────────────────────────────────────────────────

const SECTIONS = [
  {
    id: "overview",
    label: "Overview",
    title: "System Overview",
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
    label: "Dashboard",
    title: "Dashboard — 3D Globe",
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
    label: "Objects",
    title: "Objects — Catalog Browser",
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
    label: "Collisions",
    title: "Collisions — Risk Alerts",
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
    label: "Maneuvers",
    title: "Maneuvers — CAM Simulator",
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
    label: "Prediction",
    title: "Prediction — ML Risk Tool",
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
    label: "Analytics",
    title: "Analytics — Model Performance",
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
    label: "Detection",
    title: "Detection — Historical Classification",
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
    label: "Comparison",
    title: "Comparison — Side by Side",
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
    label: "Reports",
    title: "Reports — PDF Generator",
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
    label: "Awareness",
    title: "Awareness Module",
    content: [
      {
        heading: "What is the Awareness Module?",
        text: "The Awareness Module is an educational section that explains the space debris problem through cinematic animations, interactive simulations, real data visualizations, and global policy information.",
      },
      {
        heading: "What sections does it cover?",
        text: "The module has 9 sections:\n• Hero — introduction to the problem\n• Scale — animated stat counters with real data\n• Kessler Syndrome — chain reaction simulation\n• Orbital Zones — LEO, MEO, GEO, HEO explained\n• Debris Cloud — full-width particle visualization\n• Detection — radar animation and ML metrics\n• Mitigation — 4 key strategies\n• Global Guidelines — ESA, NASA, COPUOS, IADC\n• CTA — call to action",
      },
      {
        heading: "What is the Kessler Syndrome?",
        text: "Kessler Syndrome is a cascade effect where one collision creates debris that causes more collisions, creating exponentially more debris until an entire orbital zone becomes unusable. First theorized by NASA scientist Donald Kessler in 1978.",
      },
    ],
  },
  {
    id: "account",
    label: "Account",
    title: "Account & Profile",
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
  const [scrollY, setScrollY] = useState(0);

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

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const allSections = [...SECTIONS, { id: "faq", label: "FAQ", title: "Frequently Asked Questions" }];

  return (
    <div style={{
      backgroundColor: "#000",
      color: "#fff",
      minHeight: "100vh",
      fontFamily: "'Jost', 'Helvetica Neue', sans-serif",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500&family=Jost:wght@200;300;400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }

        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: #000; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }

        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        @keyframes spin   { to { transform: rotate(360deg); } }

        .content-animate { animation: fadeUp 0.45s ease both; }

        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 20px;
          background: transparent;
          border: none;
          border-left: 1px solid transparent;
          color: rgba(255,255,255,0.3);
          font-size: 11px;
          font-weight: 300;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          cursor: pointer;
          font-family: 'Jost', sans-serif;
          text-align: left;
          width: 100%;
          transition: all 0.22s ease;
        }
        .sidebar-link:hover {
          color: rgba(255,255,255,0.75);
          border-left-color: rgba(255,255,255,0.18);
        }
        .sidebar-link.active {
          color: rgba(255,255,255,0.88);
          border-left-color: rgba(255,255,255,0.55);
          background: rgba(255,255,255,0.03);
        }

        .card {
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.06);
          padding: 28px 30px;
          transition: border-color 0.3s ease, transform 0.3s ease;
        }
        .card:hover {
          border-color: rgba(255,255,255,0.12);
          transform: translateX(5px);
        }

        .faq-card {
          border: 1px solid rgba(255,255,255,0.06);
          overflow: hidden;
          transition: border-color 0.25s;
        }
        .faq-card.open {
          border-color: rgba(255,255,255,0.14);
        }

        .search-input {
          width: 100%;
          padding: 11px 18px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          color: rgba(255,255,255,0.8);
          font-size: 12px;
          font-family: 'Jost', sans-serif;
          font-weight: 300;
          letter-spacing: 0.05em;
          outline: none;
          transition: border-color 0.25s;
        }
        .search-input:focus {
          border-color: rgba(255,255,255,0.2);
        }
        .search-input::placeholder {
          color: rgba(255,255,255,0.2);
          letter-spacing: 0.08em;
        }

        @media (max-width: 820px) {
          .help-layout { flex-direction: column !important; }
          .help-sidebar {
            width: 100% !important;
            position: relative !important;
            height: auto !important;
            border-right: none !important;
            border-bottom: 1px solid rgba(255,255,255,0.05) !important;
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: wrap !important;
            gap: 4px !important;
            padding: 16px !important;
          }
          .sidebar-link { width: auto !important; padding: 8px 14px !important; border-left: none !important; border-bottom: 1px solid transparent !important; }
          .sidebar-link.active { border-left: none !important; border-bottom-color: rgba(255,255,255,0.55) !important; }
          .help-main { padding: 32px 20px !important; }
        }
      `}</style>

      {/* ── Navbar — matches homepage style ── */}
      <nav style={{
        position:       "fixed",
        top:            0, left: 0, right: 0,
        zIndex:         1000,
        background:     scrollY > 40 ? "rgba(0,0,0,0.88)" : "transparent",
        backdropFilter: scrollY > 40 ? "blur(20px)" : "none",
        borderBottom:   scrollY > 40 ? "1px solid rgba(255,255,255,0.06)" : "none",
        transition:     "all 0.4s ease",
        padding:        "20px 52px",
        display:        "flex",
        justifyContent: "space-between",
        alignItems:     "center",
      }}>
        {/* Logo */}
        <span
          onClick={() => navigate("/")}
          style={{
            fontFamily: "'Jost', sans-serif",
            color: "rgba(255,255,255,0.45)",
            fontSize: 11,
            fontWeight: 300,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            cursor: "pointer",
            transition: "color 0.2s",
          }}
          onMouseEnter={e => e.target.style.color = "rgba(255,255,255,0.85)"}
          onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.45)"}
        >
          Space Debris Tracker
        </span>

        {/* Right side */}
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          <span
            style={{
              fontFamily: "'Jost', sans-serif",
              color: "rgba(255,255,255,0.3)",
              fontSize: 10,
              fontWeight: 300,
              letterSpacing: "0.28em",
              textTransform: "uppercase",
            }}
          >
            Help Center
          </span>
          <button
            onClick={() => navigate(-1)}
            style={{
              background: "transparent",
              color: "rgba(255,255,255,0.45)",
              border: "1px solid rgba(255,255,255,0.12)",
              padding: "8px 22px",
              fontSize: 10,
              fontWeight: 300,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              cursor: "pointer",
              fontFamily: "'Jost', sans-serif",
              transition: "all 0.25s ease",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.color = "rgba(255,255,255,0.85)";
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.3)";
              e.currentTarget.style.background = "rgba(255,255,255,0.04)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.color = "rgba(255,255,255,0.45)";
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)";
              e.currentTarget.style.background = "transparent";
            }}
          >
            Back
          </button>
        </div>
      </nav>

      {/* ── Layout ── */}
      <div className="help-layout" style={{ display: "flex", minHeight: "100vh", paddingTop: 68 }}>

        {/* ── Sidebar ── */}
        <div
          className="help-sidebar"
          style={{
            width: 230,
            borderRight: "1px solid rgba(255,255,255,0.05)",
            paddingTop: 48,
            paddingBottom: 32,
            position: "sticky",
            top: 68,
            height: "calc(100vh - 68px)",
            overflowY: "auto",
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <div style={{
            padding: "0 20px 16px",
            color: "rgba(255,255,255,0.18)",
            fontSize: 9,
            letterSpacing: "0.3em",
            fontFamily: "'Jost', sans-serif",
            fontWeight: 400,
            textTransform: "uppercase",
          }}>
            Sections
          </div>

          {SECTIONS.map(s => (
            <button
              key={s.id}
              className={`sidebar-link${activeSection === s.id ? " active" : ""}`}
              onClick={() => { setActiveSection(s.id); setSearch(""); }}
            >
              {s.label}
            </button>
          ))}

          <div style={{ margin: "16px 20px 12px", height: 1, background: "rgba(255,255,255,0.05)" }} />

          <button
            className={`sidebar-link${activeSection === "faq" ? " active" : ""}`}
            onClick={() => { setActiveSection("faq"); setSearch(""); }}
          >
            FAQ
          </button>
        </div>

        {/* ── Main content ── */}
        <div
          className="help-main"
          style={{
            flex: 1,
            padding: "52px 64px",
            maxWidth: 880,
            overflowY: "auto",
          }}
        >

          {/* ── FAQ ── */}
          {activeSection === "faq" ? (
            <div className="content-animate" key="faq">

              {/* Header */}
              <div style={{ marginBottom: 52, paddingBottom: 32, borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <div style={{ width: 28, height: 1, background: "rgba(255,255,255,0.2)", marginBottom: 18 }} />
                <p style={{ color: "rgba(255,255,255,0.28)", fontSize: 9, letterSpacing: "0.32em", marginBottom: 16, fontFamily: "'Jost',sans-serif", fontWeight: 400, textTransform: "uppercase" }}>
                  Help Center
                </p>
                <h1 style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: "clamp(32px, 4vw, 52px)",
                  fontWeight: 300,
                  color: "#fff",
                  letterSpacing: "-0.02em",
                  lineHeight: 1.06,
                  marginBottom: 14,
                }}>
                  Frequently Asked{" "}
                  <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.55)", fontWeight: 300 }}>Questions</em>
                </h1>
                <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 13, lineHeight: 1.75, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
                  Common questions about the Space Debris Tracker system.
                </p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {FAQ.map((item, i) => (
                  <div
                    key={i}
                    className={`faq-card${openFaq === i ? " open" : ""}`}
                  >
                    <button
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      style={{
                        width: "100%",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "18px 22px",
                        background: openFaq === i ? "rgba(255,255,255,0.03)" : "transparent",
                        border: "none",
                        cursor: "pointer",
                        color: openFaq === i ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.55)",
                        fontSize: 13,
                        fontWeight: 400,
                        fontFamily: "'Jost', sans-serif",
                        textAlign: "left",
                        gap: 16,
                        letterSpacing: "0.01em",
                        transition: "color 0.2s, background 0.2s",
                      }}
                    >
                      <span>{item.q}</span>
                      <span style={{
                        fontSize: 18,
                        flexShrink: 0,
                        color: "rgba(255,255,255,0.25)",
                        fontWeight: 300,
                        lineHeight: 1,
                      }}>
                        {openFaq === i ? "−" : "+"}
                      </span>
                    </button>
                    {openFaq === i && (
                      <div style={{ padding: "0 22px 20px" }}>
                        <p style={{ color: "rgba(255,255,255,0.38)", fontSize: 13, lineHeight: 1.9, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
                          {item.a}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

          ) : current ? (

            /* ── Section content ── */
            <div className="content-animate" key={activeSection}>

              {/* Section header */}
              <div style={{ marginBottom: 48, paddingBottom: 32, borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <div style={{ width: 28, height: 1, background: "rgba(255,255,255,0.2)", marginBottom: 18 }} />
                <p style={{ color: "rgba(255,255,255,0.28)", fontSize: 9, letterSpacing: "0.32em", marginBottom: 16, fontFamily: "'Jost',sans-serif", fontWeight: 400, textTransform: "uppercase" }}>
                  Help Center
                </p>
                <h1 style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: "clamp(28px, 3.5vw, 48px)",
                  fontWeight: 300,
                  color: "#fff",
                  letterSpacing: "-0.02em",
                  lineHeight: 1.06,
                  marginBottom: 20,
                }}>
                  {current.title.includes("—") ? (
                    <>
                      {current.title.split("—")[0].trim()}
                      <br />
                      <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.52)", fontWeight: 300 }}>
                        — {current.title.split("—")[1].trim()}
                      </em>
                    </>
                  ) : (
                    current.title
                  )}
                </h1>

                {/* Search */}
                <input
                  className="search-input"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder={`Search in ${current.label}...`}
                />
              </div>

              {/* Cards */}
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {filteredContent?.length === 0 && (
                  <p style={{ color: "rgba(255,255,255,0.2)", fontSize: 13, textAlign: "center", padding: "48px 0", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
                    No results found for "{search}"
                  </p>
                )}

                {filteredContent?.map((item, i) => (
                  <div key={i} className="card">
                    {/* Heading row */}
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 14, marginBottom: 14 }}>
                      <div style={{ width: 1, height: 18, background: "rgba(255,255,255,0.2)", flexShrink: 0, marginTop: 3 }} />
                      <h3 style={{
                        fontSize: 14,
                        fontWeight: 400,
                        color: "rgba(255,255,255,0.82)",
                        letterSpacing: "0.02em",
                        fontFamily: "'Jost', sans-serif",
                        lineHeight: 1.4,
                      }}>
                        {item.heading}
                      </h3>
                    </div>

                    {/* Body text with line-break handling */}
                    <div style={{ paddingLeft: 15 }}>
                      {item.text.split("\n").map((line, li) => (
                        <p key={li} style={{
                          color: line.startsWith("•") ? "rgba(255,255,255,0.52)" : "rgba(255,255,255,0.32)",
                          fontSize: 13,
                          lineHeight: 1.9,
                          marginBottom: line === "" ? 6 : 0,
                          paddingLeft: line.startsWith("•") ? 10 : 0,
                          fontFamily: "'Jost', sans-serif",
                          fontWeight: 300,
                        }}>
                          {line || "\u00A0"}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Other sections */}
              <div style={{ marginTop: 56, paddingTop: 28, borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                <p style={{ color: "rgba(255,255,255,0.18)", fontSize: 9, letterSpacing: "0.28em", marginBottom: 18, fontFamily: "'Jost',sans-serif", textTransform: "uppercase", fontWeight: 400 }}>
                  Other Sections
                </p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {SECTIONS.filter(s => s.id !== activeSection).map(s => (
                    <button
                      key={s.id}
                      onClick={() => { setActiveSection(s.id); setSearch(""); }}
                      style={{
                        background: "transparent",
                        border: "1px solid rgba(255,255,255,0.08)",
                        color: "rgba(255,255,255,0.35)",
                        padding: "7px 16px",
                        fontSize: 10,
                        fontWeight: 300,
                        letterSpacing: "0.16em",
                        textTransform: "uppercase",
                        cursor: "pointer",
                        fontFamily: "'Jost', sans-serif",
                        transition: "all 0.22s ease",
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.color = "rgba(255,255,255,0.75)";
                        e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
                        e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.color = "rgba(255,255,255,0.35)";
                        e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                        e.currentTarget.style.background = "transparent";
                      }}
                    >
                      {s.label}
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