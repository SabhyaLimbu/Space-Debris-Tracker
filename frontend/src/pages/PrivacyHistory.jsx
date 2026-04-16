import { useEffect, useState } from "react";

const StatusBadge = ({ enabled, always }) => {
  let label = "Disabled";
  if (always) label = "Always Enabled";
  else if (enabled) label = "Enabled";

  return (
    <span className="px-3 py-1 text-xs rounded-full border border-gray-700 text-gray-400">
      {label}
    </span>
  );
};

const PrivacyHistory = () => {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const savedHistory = JSON.parse(localStorage.getItem("privacyHistory")) || [];
    setHistory(savedHistory.reverse());
  }, []);

  const restoreSettings = (entry) => {
    localStorage.setItem("privacyPrefs", JSON.stringify(entry));
    alert("Preferences restored. They will be active on next visit.");
  };

  const clearHistory = () => {
    if (window.confirm("Are you sure you want to clear privacy history?")) {
      localStorage.removeItem("privacyHistory");
      setHistory([]);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white px-6 py-28">
      <div className="max-w-5xl mx-auto">

        <div className="flex justify-between items-center mb-10">
          <h1 className="text-5xl font-bold">Privacy Settings History</h1>
          {history.length > 0 && (
            <button
              onClick={clearHistory}
              className="bg-gray-800 hover:bg-gray-700 border border-gray-700 px-4 py-2 rounded-lg text-sm transition"
            >
              Clear History
            </button>
          )}
        </div>

        <p className="text-lg text-gray-400 mb-12 leading-relaxed">
          This page shows previously saved privacy preferences on this device.
          You can review or restore past settings.
        </p>

        {history.length === 0 ? (
          <p className="text-gray-500">No privacy settings history available yet.</p>
        ) : (
          <div className="space-y-8">
            {history.map((entry, index) => (
              <div
                key={index}
                className="bg-gray-900 p-8 rounded-2xl border border-gray-800"
              >
                <div className="flex justify-between items-center mb-6">
                  <p className="text-sm text-gray-500">
                    Saved on: {new Date(entry.timestamp).toLocaleString()}
                  </p>
                  <button
                    onClick={() => restoreSettings(entry)}
                    className="bg-gray-800 hover:bg-gray-700 border border-gray-700 px-4 py-2 rounded-lg text-sm transition"
                  >
                    Restore
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-6 text-base">
                  <div className="flex justify-between items-center">
                    <span>Functional Services</span>
                    <StatusBadge enabled={entry.functional} />
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Statistics</span>
                    <StatusBadge enabled={entry.statistics} />
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Personalization</span>
                    <StatusBadge enabled={entry.personalization} />
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Marketing</span>
                    <StatusBadge enabled={entry.marketing} />
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Security</span>
                    <StatusBadge always />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default PrivacyHistory;
