import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const SettingCard = ({ title, description, checked, onChange, disabled }) => (
  <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800 flex justify-between items-start">
    <div>
      <h2 className="text-2xl font-semibold mb-2">{title}</h2>
      <p className="text-gray-400 text-base leading-relaxed max-w-2xl">
        {description}
      </p>
    </div>

    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}   // 🔥 correct value handling
      disabled={disabled}
      className="w-6 h-6 accent-white cursor-pointer"
    />
  </div>
);

const PrivacySettings = () => {
  const navigate = useNavigate();

  const [functional, setFunctional] = useState(true);
  const [statistics, setStatistics] = useState(false);
  const [personalization, setPersonalization] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [security] = useState(true); // Always required

  // 🔹 Load saved preferences
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("privacyPrefs"));
    if (saved) {
      setFunctional(saved.functional ?? true);
      setStatistics(saved.statistics ?? false);
      setPersonalization(saved.personalization ?? false);
      setMarketing(saved.marketing ?? false);
    }
  }, []);

  // 🔹 Save preferences + history
  const savePreferences = () => {
    console.log("Saving prefs:", {
      functional,
      statistics,
      personalization,
      marketing,
      security
    });

    const prefs = {
      functional,
      statistics,
      personalization,
      marketing,
      security,
      timestamp: new Date().toISOString(),
    };

    // Save latest
    localStorage.setItem("privacyPrefs", JSON.stringify(prefs));

    // Save history
    const history = JSON.parse(localStorage.getItem("privacyHistory")) || [];
    history.push(prefs);
    localStorage.setItem("privacyHistory", JSON.stringify(history));

    alert("Preferences saved successfully!");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-black text-white px-6 py-28">
      <div className="max-w-4xl mx-auto">

        <h1 className="text-5xl font-bold mb-10">Privacy Settings</h1>

        <p className="text-lg text-gray-300 mb-12 leading-relaxed">
          Manage how your data is used on the Space Debris Tracker platform.
          Only essential services are required. Optional settings help improve
          performance and personalization.
        </p>

        <div className="space-y-8">

          <SettingCard
            title="Functional Services"
            description="Required for core platform features such as login, preferences, and simulations."
            checked={functional}
            onChange={setFunctional}
          />

          <SettingCard
            title="Statistics"
            description="Helps us understand user interactions to improve platform performance."
            checked={statistics}
            onChange={setStatistics}
          />

          <SettingCard
            title="Personalization"
            description="Allows the platform to remember your preferences and customize content."
            checked={personalization}
            onChange={setPersonalization}
          />

          <SettingCard
            title="Marketing & Outreach"
            description="Used only for academic project updates and awareness communications."
            checked={marketing}
            onChange={setMarketing}
          />

          <SettingCard
            title="Security & Protection"
            description="Essential for authentication, fraud prevention, and system protection."
            checked={security}
            disabled
          />

        </div>

        <div className="mt-10 text-sm text-gray-500">
          Functional: {functional ? "true" : "false"} | 
          Statistics: {statistics ? "true" : "false"} | 
          Personalization: {personalization ? "true" : "false"} | 
          Marketing: {marketing ? "true" : "false"}
        </div>

        <div className="mt-12 text-center">
          <button
            onClick={savePreferences}
            className="bg-white text-black px-8 py-3 rounded-xl font-semibold hover:scale-105 transition"
          >
            Save Preferences
          </button>
        </div>

      </div>
    </div>
  );
};

export default PrivacySettings;
