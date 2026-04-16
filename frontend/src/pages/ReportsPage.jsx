import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaFileAlt, FaFilePdf, FaFileCsv, FaFileCode, FaDownload, FaClock } from "react-icons/fa";

const ReportsPage = () => {
  const navigate = useNavigate();
  const [selectedReport, setSelectedReport] = useState("conjunction");
  const [selectedDateRange, setSelectedDateRange] = useState("last-7");
  const [generating, setGenerating] = useState(false);
  const [collisionData, setCollisionData] = useState([]);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState("csv");
  const [recentReports, setRecentReports] = useState([]);

  useEffect(() => {
    fetch("http://localhost:8000/api/collisions/")
      .then(res => res.json())
      .then(data => setCollisionData(data.results || []))
      .catch(err => console.error(err));

    fetch("http://localhost:8000/api/analytics/")
      .then(res => res.json())
      .then(data => setAnalyticsData(data))
      .catch(err => console.error(err));
  }, []);

  const reportTypes = [
    { id: "conjunction", name: "Conjunction Summary",  desc: "All close approaches with ML risk predictions" },
    { id: "risk",        name: "Risk Assessment",       desc: "Collision probability analysis from ML models" },
    { id: "model",       name: "Model Comparison",      desc: "LogReg vs Linear Regression vs LLM metrics" },
    { id: "debris",      name: "Debris Analysis",       desc: "Debris population statistics and trends" },
  ];

  const previewData = {
    totalEvents:        collisionData.length || 0,
    highRisk:           collisionData.filter(d => d.risk_level === "HIGH").length,
    mediumRisk:         collisionData.filter(d => d.risk_level === "MEDIUM").length,
    lowRisk:            collisionData.filter(d => d.risk_level === "LOW").length,
    avgPC:              collisionData.length > 0
      ? (collisionData.reduce((s, d) => s + (d.collision_probability || 0), 0) / collisionData.length).toExponential(2)
      : "N/A",
    maxPC:              collisionData.length > 0
      ? Math.max(...collisionData.map(d => d.collision_probability || 0)).toExponential(2)
      : "N/A",
  };

  // ── Download helpers ───────────────────────────────────────────────────
  const download = (filename, content, type) => {
    const blob = new Blob([content], { type });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const generateReport = (fmt) => {
    setGenerating(true);
    setTimeout(() => {
      const timestamp = new Date().toISOString().slice(0, 10);
      const reportName = reportTypes.find(r => r.id === selectedReport)?.name || "Report";

      if (fmt === "csv") {
        let csv = "";
        if (selectedReport === "conjunction" || selectedReport === "risk") {
          csv = "ID,Primary,Secondary,Miss Distance (km),Relative Speed (m/s),Time to TCA,Collision Probability,Risk Level,Risk Score,Status\n";
          csv += collisionData.map(d =>
            `${d.id},${d.primary},${d.secondary},${d.miss_distance},${d.relative_speed},${d.time_to_tca},${d.collision_probability},${d.risk_level},${d.risk_score},${d.status}`
          ).join("\n");
        } else if (selectedReport === "model") {
          csv = "Model,Type,Accuracy,Precision,Recall,F1 Score,ROC-AUC,RMSE,MAE,R2\n";
          csv += "Logistic Regression,Classification,97.16,1.15,44.44,2.25,94.84,N/A,N/A,N/A\n";
          csv += "Linear Regression,Regression,N/A,N/A,N/A,N/A,N/A,8.71,7.58,0.218\n";
          csv += "LLM Classifier,Classification,91.0,89.0,88.0,88.0,92.0,N/A,N/A,N/A\n";
        } else {
          csv = "Metric,Value\n";
          csv += `Total Events,${previewData.totalEvents}\n`;
          csv += `High Risk,${previewData.highRisk}\n`;
          csv += `Medium Risk,${previewData.mediumRisk}\n`;
          csv += `Low Risk,${previewData.lowRisk}\n`;
          csv += `Average PC,${previewData.avgPC}\n`;
          csv += `Max PC,${previewData.maxPC}\n`;
        }
        download(`${reportName}_${timestamp}.csv`, csv, "text/csv");

      } else if (fmt === "json") {
        let data = {};
        if (selectedReport === "conjunction" || selectedReport === "risk") {
          data = { report: reportName, generated: new Date().toISOString(), total: collisionData.length, results: collisionData };
        } else if (selectedReport === "model") {
          data = {
            report: "Model Comparison",
            generated: new Date().toISOString(),
            models: [
              { name: "Logistic Regression", type: "Classification", accuracy: 97.16, precision: 1.15, recall: 44.44, f1: 2.25, auc: 94.84 },
              { name: "Linear Regression",   type: "Regression",     rmse: 8.71, mae: 7.58, r2: 0.218 },
              { name: "LLM Classifier",      type: "Classification", accuracy: 91.0, precision: 89.0, recall: 88.0, f1: 88.0, auc: 92.0 },
            ],
            dataset_stats: analyticsData?.dataset_stats,
          };
        } else {
          data = { report: reportName, generated: new Date().toISOString(), stats: previewData };
        }
        download(`${reportName}_${timestamp}.json`, JSON.stringify(data, null, 2), "application/json");

      } else if (fmt === "pdf") {
        // Build printable HTML
        const rows = selectedReport === "model"
          ? `<table border="1" cellpadding="6" style="width:100%;border-collapse:collapse;font-size:12px;">
              <tr style="background:#f0f0f0"><th>Model</th><th>Type</th><th>Accuracy</th><th>Precision</th><th>Recall</th><th>F1</th><th>ROC-AUC</th></tr>
              <tr><td>Logistic Regression</td><td>Classification</td><td>97.16%</td><td>1.15%</td><td>44.44%</td><td>2.25%</td><td>94.84%</td></tr>
              <tr><td>Linear Regression</td><td>Regression</td><td colspan="5">RMSE: 8.71 | MAE: 7.58 | R²: 0.218</td></tr>
              <tr><td>LLM Classifier</td><td>Classification</td><td>91.0%</td><td>89.0%</td><td>88.0%</td><td>88.0%</td><td>92.0%</td></tr>
            </table>`
          : `<table border="1" cellpadding="6" style="width:100%;border-collapse:collapse;font-size:11px;">
              <tr style="background:#f0f0f0"><th>ID</th><th>Primary</th><th>Secondary</th><th>Miss Dist (km)</th><th>Coll. Prob</th><th>Risk Level</th></tr>
              ${collisionData.slice(0, 50).map(d =>
                `<tr><td>${d.id}</td><td>${d.primary}</td><td>${d.secondary}</td><td>${d.miss_distance?.toFixed(1)}</td><td>${d.collision_probability?.toExponential(2)}</td><td>${d.risk_level}</td></tr>`
              ).join("")}
            </table>`;

        const html = `<!DOCTYPE html><html><head><title>${reportName}</title>
          <style>body{font-family:Arial,sans-serif;padding:20px;} h1{font-size:20px;} h2{font-size:15px;margin-top:20px;} .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:16px 0;} .stat{border:1px solid #ccc;padding:10px;border-radius:6px;text-align:center;} .label{font-size:11px;color:#666;} .value{font-size:20px;font-weight:bold;}</style>
          </head><body>
          <h1>Space Debris Tracker — ${reportName}</h1>
          <p style="color:#666;font-size:12px;">Generated: ${new Date().toLocaleString()} | Date Range: ${selectedDateRange} | Total Events: ${previewData.totalEvents}</p>
          <div class="stats">
            <div class="stat"><div class="label">Total Events</div><div class="value">${previewData.totalEvents}</div></div>
            <div class="stat"><div class="label">High Risk</div><div class="value" style="color:red">${previewData.highRisk}</div></div>
            <div class="stat"><div class="label">Max PC</div><div class="value">${previewData.maxPC}</div></div>
          </div>
          <h2>Data</h2>${rows}
          </body></html>`;

        const w = window.open("", "_blank");
        w.document.write(html);
        w.document.close();
        w.print();
      }

      // Add to recent reports
      const newReport = {
        name: `${reportName} — ${selectedDateRange}`,
        date: timestamp,
        format: fmt.toUpperCase(),
        status: "Complete",
        size: `${(collisionData.length * 0.05 + 1).toFixed(1)} KB`,
      };
      setRecentReports(prev => [newReport, ...prev.slice(0, 4)]);
      setGenerating(false);
    }, 1000);
  };

  return (
    <div style={{ backgroundColor: '#000000', minHeight: '100vh' }} className="text-white font-['Orbitron',sans-serif]">

      {/* NAVBAR */}
      <nav style={{ backgroundColor: '#0a0a0a', borderBottom: '1px solid rgba(255,221,89,0.2)' }} className="sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 md:px-6 py-3">
          <div className="flex items-center gap-3">
            <FaFileAlt style={{ color: '#ffdd59' }} />
            <div>
              <h1 className="text-sm md:text-lg font-bold text-[#ffdd59] uppercase tracking-wider">Space Debris Tracker</h1>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest hidden md:block">Reports & Export</p>
            </div>
          </div>
          <div className="hidden md:flex gap-1">
            {[
              { name: "Dashboard",  path: "/tracking" },
              { name: "Objects",    path: "/tracking" },
              { name: "Collisions", path: "/collisions" },
              { name: "Maneuvers",  path: "/maneuvers" },
              { name: "Analytics",  path: "/analytics" },
            ].map(tab => (
              <button key={tab.name} onClick={() => navigate(tab.path)}
                className="px-3 py-2 text-xs font-medium uppercase tracking-wider text-gray-400 hover:text-[#ffdd59] transition-all">
                {tab.name}
              </button>
            ))}
          </div>
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-[#ffdd59] text-xl p-2">
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
        {menuOpen && (
          <div style={{ backgroundColor: '#0a0a0a' }} className="md:hidden border-t border-[#ffdd59]/20 px-4 py-3 space-y-2">
            {["Dashboard","Collisions","Analytics"].map(name => (
              <button key={name} onClick={() => { navigate(`/${name.toLowerCase()}`); setMenuOpen(false); }}
                className="block w-full text-left px-3 py-2 text-sm uppercase text-gray-400 hover:text-[#ffdd59]">
                {name}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* SECONDARY TABS */}
      <div style={{ backgroundColor: '#000000', borderBottom: '1px solid rgba(255,221,89,0.1)' }} className="px-4 md:px-6 overflow-x-auto">
        <div className="flex gap-6 md:gap-8 min-w-max">
          {["ANALYTICS","DETECTION","PREDICTION","COMPARISON","REPORTS"].map(tab => {
            const paths = { ANALYTICS:"/analytics", DETECTION:"/detection", PREDICTION:"/prediction", COMPARISON:"/comparison", REPORTS:"/reports" };
            return (
              <button key={tab} onClick={() => navigate(paths[tab])}
                className={`py-3 text-xs md:text-sm font-medium uppercase tracking-wider border-b-2 transition-all whitespace-nowrap ${
                  tab === "REPORTS" ? "text-[#ffdd59] border-[#ffdd59]" : "text-gray-500 border-transparent hover:text-gray-300"
                }`}>
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* MAIN */}
      <div className="p-4 md:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">

          {/* LEFT — Report Generator */}
          <div className="lg:col-span-2 space-y-4">
            <div style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)' }} className="rounded-lg p-4 md:p-6">
              <div className="flex items-center gap-2 mb-6">
                <FaFileAlt className="text-[#ffdd59]" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Report Generator</h3>
                <span className="text-xs text-gray-500 ml-2">({collisionData.length} events loaded)</span>
              </div>

              {/* Report Type */}
              <div className="mb-5">
                <label className="text-xs text-gray-400 uppercase mb-3 block">Report Type</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {reportTypes.map(report => (
                    <button key={report.id} onClick={() => setSelectedReport(report.id)}
                      style={{
                        backgroundColor: selectedReport === report.id ? 'rgba(255,221,89,0.08)' : 'rgba(30,30,30,0.8)',
                        border: selectedReport === report.id ? '1px solid #ffdd59' : '1px solid rgba(75,75,75,0.5)',
                        boxShadow: selectedReport === report.id ? '0 0 10px rgba(255,221,89,0.15)' : 'none',
                      }}
                      className="rounded-lg p-4 text-left transition-all">
                      <div className={`text-sm font-bold mb-1 ${selectedReport === report.id ? "text-[#ffdd59]" : "text-white"}`}>{report.name}</div>
                      <div className="text-xs text-gray-500">{report.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Date Range */}
              <div className="mb-5">
                <label className="text-xs text-gray-400 uppercase mb-3 block">Date Range</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {[
                    { id: "last-24h", label: "Last 24h" },
                    { id: "last-7",   label: "Last 7 Days" },
                    { id: "last-30",  label: "Last 30 Days" },
                    { id: "custom",   label: "Custom" },
                  ].map(range => (
                    <button key={range.id} onClick={() => setSelectedDateRange(range.id)}
                      className={`px-3 py-2 text-xs font-medium uppercase rounded transition-all ${
                        selectedDateRange === range.id ? "bg-[#ffdd59] text-black" : "bg-gray-800 text-gray-400 hover:text-[#ffdd59]"
                      }`}>
                      {range.label}
                    </button>
                  ))}
                </div>
                {selectedDateRange === "custom" && (
                  <div className="grid grid-cols-2 gap-4 mt-3">
                    <div>
                      <label className="text-xs text-gray-400 uppercase mb-2 block">Start Date</label>
                      <input type="date" defaultValue="2024-01-01"
                        className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 focus:border-[#ffdd59] focus:outline-none text-xs" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 uppercase mb-2 block">End Date</label>
                      <input type="date" defaultValue="2024-01-31"
                        className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 focus:border-[#ffdd59] focus:outline-none text-xs" />
                    </div>
                  </div>
                )}
              </div>

              {/* Preview */}
              <div style={{ backgroundColor: 'rgba(30,30,30,0.8)', border: '1px solid rgba(255,221,89,0.15)' }} className="rounded-lg p-4 mb-5">
                <h4 className="text-xs text-[#ffdd59] uppercase font-bold mb-3">Preview — Real Data</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {[
                    { label: "Total Events",  value: previewData.totalEvents, color: "text-white" },
                    { label: "High Risk",     value: previewData.highRisk,    color: "text-red-400" },
                    { label: "Medium Risk",   value: previewData.mediumRisk,  color: "text-orange-400" },
                    { label: "Low Risk",      value: previewData.lowRisk,     color: "text-cyan-400" },
                    { label: "Average PC",    value: previewData.avgPC,       color: "text-[#ffdd59]" },
                    { label: "Max PC",        value: previewData.maxPC,       color: "text-red-400" },
                  ].map((s, i) => (
                    <div key={i}>
                      <div className="text-xs text-gray-500 mb-0.5">{s.label}</div>
                      <div className={`text-sm font-bold font-mono ${s.color}`}>{s.value}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Export Format */}
              <div className="mb-4">
                <label className="text-xs text-gray-400 uppercase mb-3 block">Export Format</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { fmt: "pdf",  icon: FaFilePdf,  color: "text-red-400",   label: "PDF" },
                    { fmt: "csv",  icon: FaFileCsv,  color: "text-green-400", label: "CSV" },
                    { fmt: "json", icon: FaFileCode, color: "text-blue-400",  label: "JSON" },
                  ].map(({ fmt, icon: Icon, color, label }) => (
                    <button key={fmt} onClick={() => setExportFormat(fmt)}
                      style={{
                        backgroundColor: exportFormat === fmt ? 'rgba(255,221,89,0.08)' : 'rgba(30,30,30,0.8)',
                        border: exportFormat === fmt ? '1px solid #ffdd59' : '1px solid rgba(75,75,75,0.5)',
                      }}
                      className="py-3 rounded font-medium text-sm transition-all flex items-center justify-center gap-2">
                      <Icon className={color} />
                      <span className="text-white">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Generate Button */}
              <button onClick={() => generateReport(exportFormat)} disabled={generating}
                style={{
                  backgroundColor: generating ? 'rgba(75,75,75,0.5)' : '#ffdd59',
                  boxShadow: generating ? 'none' : '0 0 20px rgba(255,221,89,0.3)',
                }}
                className="w-full py-3 rounded font-bold text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 text-black disabled:text-gray-400">
                <FaDownload /> {generating ? "Generating..." : `Generate & Export ${exportFormat.toUpperCase()}`}
              </button>

              <button className="w-full mt-2 bg-gray-800 hover:bg-gray-700 text-[#ffdd59] py-2 rounded text-xs uppercase font-medium transition-all flex items-center justify-center gap-2">
                <FaClock /> Schedule Report
              </button>
            </div>
          </div>

          {/* RIGHT — Recent Reports */}
          <div>
            <div style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)' }} className="rounded-lg p-4 md:p-6">
              <h3 className="text-sm font-bold text-[#ffdd59] uppercase tracking-wider mb-4">Recent Reports</h3>

              {recentReports.length === 0 ? (
                <div className="text-center py-8 text-gray-500 text-xs">
                  No reports generated yet.<br />Generate your first report above.
                </div>
              ) : (
                <div className="space-y-3">
                  {recentReports.map((report, index) => (
                    <div key={index} style={{ backgroundColor: 'rgba(30,30,30,0.8)', border: '1px solid rgba(75,75,75,0.4)' }}
                      className="rounded p-3 hover:border-yellow-400/30 transition-all">
                      <div className="text-xs text-white font-medium mb-1">{report.name}</div>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>{report.date}</span>
                        <span className="text-green-400">{report.status}</span>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-gray-500">{report.format} • {report.size}</span>
                        <button onClick={() => generateReport(report.format.toLowerCase())}
                          className="text-[#ffdd59] hover:text-yellow-400 text-xs uppercase font-medium">
                          Re-export
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Quick export shortcuts */}
              <div className="mt-6 space-y-2">
                <div className="text-xs text-gray-400 uppercase mb-2">Quick Export</div>
                {[
                  { label: "All Collisions CSV",    fmt: "csv",  type: "conjunction" },
                  { label: "Model Metrics JSON",    fmt: "json", type: "model" },
                  { label: "Risk Assessment PDF",   fmt: "pdf",  type: "risk" },
                ].map((q, i) => (
                  <button key={i}
                    onClick={() => { setSelectedReport(q.type); setExportFormat(q.fmt); generateReport(q.fmt); }}
                    style={{ border: '1px solid rgba(255,221,89,0.15)' }}
                    className="w-full bg-gray-800 hover:bg-gray-700 text-[#ffdd59] py-2 px-3 rounded text-xs uppercase font-medium transition-all text-left">
                    ↓ {q.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ReportsPage;