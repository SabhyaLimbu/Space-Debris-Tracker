import { useEffect, useState, useRef } from "react";
import api from "../api/axios";

const TABS = ["Profile", "Edit", "Password"];

// ── Theme tokens (matching login modal exactly) 
// bg:       #0a0b0f  (near-black with blue tint, same as modal backdrop)
// panel:    linear-gradient(145deg, #0f1520, #0c1118)
// input bg: #0d1420
// border:   rgba(255,255,255,0.07–0.10)
// accent:   #f5c518  (IMDb yellow — same as modal title & CTA)
// text:     white / rgba(255,255,255,0.4)

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState("Profile");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const fileInputRef = useRef();

  const [editForm, setEditForm] = useState({
    bio: "", location: "", website: "",
    twitter: "", github: "", linkedin: "",
  });
  const [passwordForm, setPasswordForm] = useState({
    current_password: "", new_password: "", confirm_password: "",
  });

  useEffect(() => {
    api.get("profile/")
      .then(res => {
        setProfile(res.data);
        setEditForm({
          bio: res.data.bio || "",
          location: res.data.location || "",
          website: res.data.website || "",
          twitter: res.data.twitter || "",
          github: res.data.github || "",
          linkedin: res.data.linkedin || "",
        });
        if (res.data.avatar) setAvatarPreview(res.data.avatar);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const showSuccess = (msg) => { setSuccessMsg(msg); setErrorMsg(""); setTimeout(() => setSuccessMsg(""), 3500); };
  const showError   = (msg) => { setErrorMsg(msg); setSuccessMsg(""); setTimeout(() => setErrorMsg(""), 3500); };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleRemoveAvatar = async () => {
    try {
      const fd = new FormData();
      fd.append("remove_avatar", "true");
      const res = await api.patch("profile/", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setProfile(res.data);
    } catch {}
    setAvatarPreview(null);
    setAvatarFile(null);
    showSuccess("Profile picture removed.");
  };

  const handleEditSave = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(editForm).forEach(([k, v]) => { if (v != null) fd.append(k, v); });
      if (avatarFile) fd.append("avatar", avatarFile);
      const res = await api.patch("profile/", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setProfile(res.data);
      setAvatarFile(null);
      showSuccess("Profile updated successfully!");
      setActiveTab("Profile");
    } catch (err) {
      showError(err.response?.data ? JSON.stringify(err.response.data) : "Failed to update profile.");
    } finally { setSaving(false); }
  };

  const handlePasswordChange = async () => {
    if (passwordForm.new_password !== passwordForm.confirm_password) return showError("New passwords do not match.");
    if (passwordForm.new_password.length < 8) return showError("Password must be at least 8 characters.");
    setSaving(true);
    try {
      await api.post("change-password/", {
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password,
      });
      setPasswordForm({ current_password: "", new_password: "", confirm_password: "" });
      showSuccess("Password changed successfully!");
    } catch (err) {
      showError(err.response?.data?.detail || "Incorrect current password.");
    } finally { setSaving(false); }
  };

  const initials = profile?.username?.slice(0, 2).toUpperCase() || "??";

  if (loading) return (
    <div style={S.page}>
      <StarField />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:16, zIndex:1 }}>
        <div style={S.spinner} />
        <p style={{ color:"rgba(245,197,24,0.5)", fontFamily:"'Courier New',monospace", fontSize:12, letterSpacing:"0.25em", margin:0 }}>LOADING PROFILE...</p>
      </div>
    </div>
  );

  return (
    <div style={S.page}>
      <GlobalStyles />
      <StarField />
      <div style={S.container}>

        {/* ── Header card ── */}
        <div style={S.card}>
          {/* Banner */}
          <div style={S.banner}>
            <div style={S.bannerGlow} />
            <span style={S.bannerTag}>SPACE DEBRIS TRACKER</span>
            {[...Array(5)].map((_, i) => (
              <div key={i} style={{ position:"absolute", width:3, height:3, borderRadius:"50%", background:"rgba(245,197,24,0.25)", left:`${12+i*18}%`, top:`${25+(i%3)*22}%` }} />
            ))}
          </div>

          <div style={S.headerBody}>
            {/* Avatar row */}
            <div style={S.avatarRow}>
              <div style={{ position:"relative" }} className="avatar-wrap">
                <div style={S.avatarRing}>
                  {avatarPreview
                    ? <img src={avatarPreview} alt="avatar" style={{ width:"100%", height:"100%", objectFit:"cover" }} />
                    : <div style={S.avatarFallback}><span style={S.initials}>{initials}</span></div>
                  }
                </div>
                {activeTab === "Edit" && (
                  <button
                    style={S.avatarOverlay}
                    className="avatar-overlay"
                    onClick={() => fileInputRef.current.click()}
                  >
                    <CameraIcon size={18} />
                  </button>
                )}
                <input ref={fileInputRef} type="file" accept="image/*" style={{ display:"none" }} onChange={handleAvatarChange} />
              </div>

              <div style={S.userInfo}>
                <h1 style={S.username}>{profile?.username}</h1>
                <p style={S.email}>{profile?.email || "No email set"}</p>
              </div>

              <span style={S.badge}>ACTIVE</span>
            </div>

            {/* Stats */}
            <div style={S.statsGrid}>
              {[
                { label:"MEMBER SINCE", value: profile?.date_joined ? new Date(profile.date_joined).getFullYear() : "—" },
                { label:"LOCATION",     value: profile?.location || "—" },
                { label:"USER ID",      value: `#${profile?.user || "—"}` },
              ].map(({ label, value }) => (
                <div key={label} style={S.statBox}>
                  <p style={S.statLabel}>{label}</p>
                  <p style={S.statValue}>{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div style={S.tabBar}>
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setErrorMsg(""); setSuccessMsg(""); }}
              style={activeTab === tab ? { ...S.tab, ...S.tabActive } : S.tab}
              className="tab-btn"
            >
              {tab.toUpperCase()}
            </button>
          ))}
        </div>

        {/* ── Alerts ── */}
        {successMsg && <div style={S.alertOk}><span>✓</span>{successMsg}</div>}
        {errorMsg   && <div style={S.alertErr}><span>✕</span>{errorMsg}</div>}

        {/* ── Content card ── */}
        <div style={S.card}>

          {/* PROFILE */}
          {activeTab === "Profile" && (
            <div style={S.body}>
              <Sec title="ABOUT">
                <Row label="Bio"      value={profile?.bio}      empty="No bio added yet." multiline />
              </Sec>
              <HR />
              <Sec title="DETAILS">
                <Row label="Location" value={profile?.location} empty="No location set." />
                <Row label="Website"  value={profile?.website}  empty="No website set." link />
              </Sec>
              <HR />
              <Sec title="SOCIAL LINKS">
                <Row label="Twitter / X" value={profile?.twitter}  empty="Not connected." link />
                <Row label="GitHub"      value={profile?.github}   empty="Not connected." link />
                <Row label="LinkedIn"    value={profile?.linkedin} empty="Not connected." link />
              </Sec>
              <YBtn onClick={() => setActiveTab("Edit")}>EDIT PROFILE</YBtn>
            </div>
          )}

          {/* EDIT */}
          {activeTab === "Edit" && (
            <div style={S.body}>
              <div style={S.hint}>
                <CameraIcon size={15} color="rgba(245,197,24,0.55)" />
                <span style={S.hintText}>Hover over your avatar above to change photo</span>
                {avatarPreview && (
                  <button onClick={handleRemoveAvatar} style={S.removeBtn} className="remove-btn">
                    <TrashIcon /> REMOVE PHOTO
                  </button>
                )}
              </div>

              <Sec title="ABOUT YOU">
                <TArea label="Bio" value={editForm.bio} placeholder="Tell people about yourself..."
                  onChange={v => setEditForm({ ...editForm, bio:v })} />
                <TInput label="Location" value={editForm.location} placeholder="e.g. Kathmandu, Nepal"
                  onChange={v => setEditForm({ ...editForm, location:v })} />
              </Sec>
              <HR />
              <Sec title="WEBSITE & SOCIAL">
                <TInput label="Website"     value={editForm.website}  placeholder="https://yoursite.com"
                  onChange={v => setEditForm({ ...editForm, website:v })} />
                <TInput label="Twitter / X" value={editForm.twitter}  placeholder="https://twitter.com/username"
                  onChange={v => setEditForm({ ...editForm, twitter:v })} />
                <TInput label="GitHub"      value={editForm.github}   placeholder="https://github.com/username"
                  onChange={v => setEditForm({ ...editForm, github:v })} />
                <TInput label="LinkedIn"    value={editForm.linkedin} placeholder="https://linkedin.com/in/username"
                  onChange={v => setEditForm({ ...editForm, linkedin:v })} />
              </Sec>
              <div style={S.row}>
                <GBtn onClick={() => setActiveTab("Profile")}>CANCEL</GBtn>
                <YBtn onClick={handleEditSave} disabled={saving} flex>
                  {saving ? "SAVING..." : "SAVE CHANGES"}
                </YBtn>
              </div>
            </div>
          )}

          {/* PASSWORD */}
          {activeTab === "Password" && (
            <div style={S.body}>
              <div style={S.hint}>
                <LockIcon size={15} color="rgba(245,197,24,0.55)" />
                <span style={S.hintText}>Choose a strong password with at least 8 characters</span>
              </div>
              <Sec title="CHANGE PASSWORD">
                <PInput label="Current Password" value={passwordForm.current_password}
                  onChange={v => setPasswordForm({ ...passwordForm, current_password:v })} />
                <PInput label="New Password" value={passwordForm.new_password}
                  onChange={v => setPasswordForm({ ...passwordForm, new_password:v })} />
                <PInput label="Confirm New Password" value={passwordForm.confirm_password}
                  onChange={v => setPasswordForm({ ...passwordForm, confirm_password:v })} />
              </Sec>
              {passwordForm.new_password && <PwStrength pw={passwordForm.new_password} />}
              <div style={S.row}>
                <GBtn onClick={() => setPasswordForm({ current_password:"", new_password:"", confirm_password:"" })}>CLEAR</GBtn>
                <YBtn
                  onClick={handlePasswordChange}
                  disabled={saving || !passwordForm.current_password || !passwordForm.new_password || !passwordForm.confirm_password}
                  flex
                >
                  {saving ? "UPDATING..." : "UPDATE PASSWORD"}
                </YBtn>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Reusable primitives ──────────────────────────────────────

function Sec({ title, children }) {
  return (
    <div>
      <p style={S.secTitle}>{title}</p>
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>{children}</div>
    </div>
  );
}

function HR() { return <div style={S.hr} />; }

function Row({ label, value, empty, multiline, link }) {
  return (
    <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
      <span style={S.rowLabel}>{label}</span>
      {value
        ? link
          ? <a href={value} target="_blank" rel="noreferrer" style={S.rowLink}>{value}</a>
          : <p style={{ ...S.rowVal, whiteSpace: multiline ? "pre-wrap" : "normal", wordBreak:"break-word" }}>{value}</p>
        : <p style={S.rowEmpty}>{empty}</p>
      }
    </div>
  );
}

function TInput({ label, value, placeholder, onChange }) {
  return (
    <div style={S.fieldWrap}>
      <label style={S.fieldLabel}>{label}</label>
      <input value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)}
        className="t-input" style={S.input} />
    </div>
  );
}

function TArea({ label, value, placeholder, onChange }) {
  return (
    <div style={S.fieldWrap}>
      <label style={S.fieldLabel}>{label}</label>
      <textarea value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)}
        rows={3} className="t-input" style={{ ...S.input, resize:"none", lineHeight:1.55 }} />
    </div>
  );
}

function PInput({ label, value, onChange }) {
  const [show, setShow] = useState(false);
  return (
    <div style={S.fieldWrap}>
      <label style={S.fieldLabel}>{label}</label>
      <div style={{ position:"relative" }}>
        <input type={show ? "text" : "password"} value={value} onChange={e => onChange(e.target.value)}
          placeholder="••••••••" className="t-input" style={{ ...S.input, paddingRight:52 }} />
        <button type="button" onClick={() => setShow(!show)} style={S.eyeBtn} className="eye-btn">
          {show ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
    </div>
  );
}

function PwStrength({ pw }) {
  const checks = [
    { l:"8+ chars",  ok: pw.length >= 8 },
    { l:"Uppercase", ok: /[A-Z]/.test(pw) },
    { l:"Number",    ok: /[0-9]/.test(pw) },
    { l:"Special",   ok: /[^A-Za-z0-9]/.test(pw) },
  ];
  const score = checks.filter(c => c.ok).length;
  const color = ["#ef4444","#f97316","#f5c518","#f5c518"][score-1] || "rgba(255,255,255,0.08)";
  const label = ["Weak","Fair","Good","Strong"][score-1] || "—";
  return (
    <div style={S.strength}>
      <div style={{ display:"flex", gap:4, marginBottom:8 }}>
        {[0,1,2,3].map(i => (
          <div key={i} style={{ flex:1, height:3, borderRadius:99, background: i<score ? color : "rgba(255,255,255,0.08)", transition:"background 0.3s" }} />
        ))}
      </div>
      <div style={{ display:"flex", justifyContent:"space-between", flexWrap:"wrap", gap:8 }}>
        <span style={{ fontSize:11, fontFamily:"'Courier New',monospace", color:"rgba(255,255,255,0.3)" }}>
          Strength: <span style={{ color:"rgba(255,255,255,0.6)" }}>{label}</span>
        </span>
        <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
          {checks.map(c => (
            <span key={c.l} style={{ fontSize:10, fontFamily:"'Courier New',monospace", color: c.ok ? "rgba(245,197,24,0.7)" : "rgba(255,255,255,0.15)" }}>
              {c.ok ? "✓" : "○"} {c.l}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// Yellow CTA — matches the Login button exactly
function YBtn({ children, onClick, disabled, flex }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="y-btn"
      style={{
        ...S.yBtn,
        ...(flex ? { flex:1 } : { width:"100%" }),
        opacity: disabled ? 0.45 : 1,
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {children}
    </button>
  );
}

function GBtn({ children, onClick }) {
  return (
    <button onClick={onClick} className="g-btn" style={S.gBtn}>{children}</button>
  );
}

// ── Decorative star dots (matching the modal bg dots) ────────
function StarField() {
  const pts = [
    [6,10],[93,7],[4,52],[96,44],[2,87],[97,79],
    [50,2],[13,94],[87,91],[47,96],[78,18],[22,30],
  ];
  return (
    <>
      {pts.map(([x,y], i) => (
        <div key={i} style={{
          position:"fixed", left:`${x}%`, top:`${y}%`,
          width: i%4===0 ? 4 : 3, height: i%4===0 ? 4 : 3,
          borderRadius:"50%",
          background: i%3===0 ? "rgba(245,197,24,0.4)" : "rgba(255,255,255,0.15)",
          boxShadow: i%3===0 ? "0 0 6px rgba(245,197,24,0.35)" : "none",
          pointerEvents:"none", zIndex:0,
        }} />
      ))}
    </>
  );
}

// ── Icons ────────────────────────────────────────────────────
function CameraIcon({ size=20, color="rgba(245,197,24,0.7)" }) {
  return (
    <svg width={size} height={size} fill="none" stroke={color} strokeWidth="1.5" viewBox="0 0 24 24" style={{ flexShrink:0 }}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z" />
    </svg>
  );
}
function LockIcon({ size=20, color="rgba(245,197,24,0.7)" }) {
  return (
    <svg width={size} height={size} fill="none" stroke={color} strokeWidth="1.5" viewBox="0 0 24 24" style={{ flexShrink:0 }}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
    </svg>
  );
}
function TrashIcon() {
  return (
    <svg width={12} height={12} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" style={{ flexShrink:0 }}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
    </svg>
  );
}
function EyeIcon() {
  return (
    <svg width={15} height={15} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </svg>
  );
}
function EyeOffIcon() {
  return (
    <svg width={15} height={15} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
    </svg>
  );
}

// ── Injected global CSS ──────────────────────────────────────
function GlobalStyles() {
  return (
    <style>{`
      *, *::before, *::after { box-sizing: border-box; }

      input:-webkit-autofill,
      input:-webkit-autofill:hover,
      input:-webkit-autofill:focus {
        -webkit-box-shadow: 0 0 0 1000px #0d1420 inset !important;
        -webkit-text-fill-color: rgba(255,255,255,0.85) !important;
        caret-color: #f5c518;
      }

      .t-input::placeholder { color: rgba(255,255,255,0.2) !important; }
      .t-input:focus {
        outline: none;
        border-color: rgba(245,197,24,0.5) !important;
        background: #111c2e !important;
      }

      .tab-btn { transition: all 0.2s ease; }
      .tab-btn:hover:not([data-active]) { background: rgba(255,255,255,0.05) !important; color: rgba(255,255,255,0.7) !important; }

      .y-btn { transition: all 0.25s ease; }
      .y-btn:not(:disabled):hover {
        background: #ffd200 !important;
        transform: translateY(-1px);
        box-shadow: 0 8px 28px rgba(245,197,24,0.45), 0 2px 8px rgba(245,197,24,0.3) !important;
      }
      .y-btn:not(:disabled):active { transform: translateY(0); }

      .g-btn { transition: all 0.2s ease; }
      .g-btn:hover { background: rgba(255,255,255,0.07) !important; border-color: rgba(255,255,255,0.15) !important; }

      .eye-btn { transition: background 0.2s; }
      .eye-btn:hover { background: rgba(245,197,24,0.15) !important; }

      .remove-btn { transition: background 0.2s; }
      .remove-btn:hover { background: rgba(239,68,68,0.2) !important; }

      .avatar-wrap .avatar-overlay { opacity: 0; transition: opacity 0.2s; }
      .avatar-wrap:hover .avatar-overlay { opacity: 1 !important; }

      @keyframes spin { to { transform: rotate(360deg); } }
      @keyframes fadeUp {
        from { opacity:0; transform:translateY(12px); }
        to   { opacity:1; transform:translateY(0); }
      }
    `}</style>
  );
}

// ── Style tokens ─────────────────────────────────────────────
const S = {
  page: {
    minHeight:"100vh",
    background:"#0a0b0f",
    backgroundImage:"radial-gradient(ellipse at 18% 18%, rgba(245,197,24,0.05) 0%, transparent 55%), radial-gradient(ellipse at 82% 82%, rgba(245,197,24,0.04) 0%, transparent 55%)",
    display:"flex", alignItems:"flex-start", justifyContent:"center",
    padding:"clamp(16px,5vw,48px) clamp(12px,4vw,20px)",
    position:"relative",
  },
  container: {
    width:"100%", maxWidth:580,
    display:"flex", flexDirection:"column", gap:10,
    position:"relative", zIndex:1,
    animation:"fadeUp 0.35s ease both",
  },

  // Card (same look as login modal panel) ──
  card: {
    background:"linear-gradient(160deg, #0f1520 0%, #0c1118 100%)",
    border:"1px solid rgba(255,255,255,0.07)",
    borderRadius:18,
    overflow:"hidden",
    boxShadow:"0 12px 48px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.04)",
  },

  banner: {
    height:"clamp(60px,11vw,90px)",
    background:"linear-gradient(135deg, #08090f 0%, #0e1525 50%, #08090f 100%)",
    position:"relative", overflow:"hidden",
  },
  bannerGlow: {
    position:"absolute", inset:0,
    backgroundImage:"radial-gradient(circle at 30% 50%, rgba(245,197,24,0.07) 0%, transparent 60%)",
  },
  bannerTag: {
    position:"absolute", top:9, right:14,
    fontSize:9, letterSpacing:"0.28em", color:"rgba(245,197,24,0.28)",
    fontFamily:"'Courier New',monospace",
  },

  headerBody: { padding:"clamp(10px,3vw,18px) clamp(14px,4vw,22px) clamp(14px,3vw,20px)" },

  avatarRow: {
    display:"flex", alignItems:"flex-end", gap:"clamp(10px,2.5vw,16px)",
    marginTop:"clamp(-26px,-5vw,-38px)", marginBottom:"clamp(12px,3vw,16px)",
  },
  avatarRing: {
    width:"clamp(58px,13vw,84px)", height:"clamp(58px,13vw,84px)",
    borderRadius:13, border:"3px solid #0a0b0f", overflow:"hidden", flexShrink:0,
    boxShadow:"0 0 0 1px rgba(245,197,24,0.18), 0 4px 18px rgba(0,0,0,0.5)",
  },
  avatarFallback: {
    width:"100%", height:"100%",
    background:"linear-gradient(135deg,#181208,#261a06)",
    display:"flex", alignItems:"center", justifyContent:"center",
  },
  initials: {
    fontSize:"clamp(16px,3.5vw,24px)", fontWeight:700,
    color:"#f5c518", fontFamily:"'Courier New',monospace",
  },
  avatarOverlay: {
    position:"absolute", inset:0, borderRadius:10,
    background:"rgba(0,0,0,0.68)", border:"none",
    display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer",
  },
  userInfo: { flex:1, minWidth:0, paddingTop:"clamp(22px,4.5vw,34px)" },
  username: {
    margin:0, fontSize:"clamp(14px,3.5vw,19px)", fontWeight:700,
    color:"#ffffff", letterSpacing:"0.02em", fontFamily:"Georgia, serif",
    whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis",
  },
  email: {
    margin:"2px 0 0", fontSize:"clamp(10px,2vw,12px)",
    color:"rgba(245,197,24,0.38)", fontFamily:"'Courier New',monospace",
    whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis",
  },
  badge: {
    flexShrink:0, padding:"4px 10px", borderRadius:99,
    fontSize:8, fontFamily:"'Courier New',monospace", letterSpacing:"0.2em",
    border:"1px solid rgba(245,197,24,0.28)", color:"rgba(245,197,24,0.65)",
    background:"rgba(245,197,24,0.06)", alignSelf:"flex-start",
    marginTop:"clamp(26px,5vw,40px)",
  },
  statsGrid: {
    display:"grid",
    gridTemplateColumns:"repeat(auto-fit, minmax(110px, 1fr))",
    gap:8,
  },
  statBox: {
    background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.06)",
    borderRadius:10, padding:"9px 11px",
  },
  statLabel: { margin:"0 0 4px", fontSize:8, letterSpacing:"0.18em", color:"rgba(245,197,24,0.28)", fontFamily:"'Courier New',monospace" },
  statValue: { margin:0, fontSize:"clamp(11px,2.2vw,13px)", fontWeight:600, color:"rgba(255,255,255,0.6)", fontFamily:"'Courier New',monospace" },

  // Tabs — ghost style matching the modal
  tabBar: {
    display:"flex", gap:5,
    background:"linear-gradient(160deg,#0f1520,#0c1118)",
    border:"1px solid rgba(255,255,255,0.07)",
    borderRadius:13, padding:5,
    boxShadow:"0 6px 24px rgba(0,0,0,0.4)",
  },
  tab: {
    flex:1, padding:"clamp(8px,2vw,10px) 6px",
    borderRadius:9, border:"1px solid rgba(255,255,255,0.07)",
    background:"rgba(255,255,255,0.02)",
    color:"rgba(255,255,255,0.38)", fontSize:"clamp(9px,2vw,11px)",
    fontFamily:"'Courier New',monospace", letterSpacing:"0.12em", cursor:"pointer",
  },
  tabActive: {
    background:"rgba(245,197,24,0.11)", border:"1px solid rgba(245,197,24,0.38)",
    color:"#f5c518", boxShadow:"0 0 14px rgba(245,197,24,0.08)",
  },

  alertOk: {
    display:"flex", alignItems:"center", gap:8,
    padding:"11px 15px", borderRadius:10,
    background:"rgba(245,197,24,0.07)", border:"1px solid rgba(245,197,24,0.18)",
    color:"#f5c518", fontSize:12, fontFamily:"'Courier New',monospace",
    animation:"fadeUp 0.25s ease both",
  },
  alertErr: {
    display:"flex", alignItems:"center", gap:8,
    padding:"11px 15px", borderRadius:10,
    background:"rgba(239,68,68,0.07)", border:"1px solid rgba(239,68,68,0.2)",
    color:"#f87171", fontSize:12, fontFamily:"'Courier New',monospace",
    animation:"fadeUp 0.25s ease both",
  },

  body: { padding:"clamp(16px,4vw,22px)", display:"flex", flexDirection:"column", gap:16 },
  secTitle: { margin:"0 0 10px", fontSize:9, letterSpacing:"0.25em", color:"rgba(245,197,24,0.28)", fontFamily:"'Courier New',monospace" },
  hr: { borderTop:"1px solid rgba(255,255,255,0.05)", margin:"2px 0" },

  rowLabel: { fontSize:11, color:"rgba(255,255,255,0.28)", fontFamily:"'Courier New',monospace", width:86, flexShrink:0, paddingTop:1 },
  rowVal:   { fontSize:13, color:"rgba(255,255,255,0.7)", margin:0, flex:1 },
  rowLink:  { fontSize:13, color:"rgba(245,197,24,0.75)", flex:1, wordBreak:"break-all", textDecoration:"none" },
  rowEmpty: { fontSize:13, color:"rgba(255,255,255,0.14)", fontStyle:"italic", margin:0 },

  fieldWrap: { display:"flex", flexDirection:"column", gap:6 },
  fieldLabel: { fontSize:10, letterSpacing:"0.18em", color:"rgba(255,255,255,0.3)", fontFamily:"'Courier New',monospace" },
  // Input matches the login modal inputs exactly
  input: {
    width:"100%",
    background:"#0d1420",
    border:"1px solid rgba(255,255,255,0.1)",
    borderRadius:10,
    padding:"clamp(10px,2.5vw,13px) 16px",
    fontSize:13, color:"rgba(255,255,255,0.85)",
    fontFamily:"'Courier New',monospace",
    transition:"border-color 0.2s, background 0.2s",
  },

  hint: {
    display:"flex", alignItems:"center", gap:9, flexWrap:"wrap",
    padding:"10px 13px", borderRadius:10,
    background:"rgba(245,197,24,0.04)", border:"1px solid rgba(245,197,24,0.09)",
  },
  hintText: { flex:1, fontSize:11, color:"rgba(245,197,24,0.42)", fontFamily:"'Courier New',monospace" },
  removeBtn: {
    display:"flex", alignItems:"center", gap:6,
    padding:"5px 10px", borderRadius:7,
    background:"rgba(239,68,68,0.09)", border:"1px solid rgba(239,68,68,0.28)",
    color:"#f87171", fontSize:10, fontFamily:"'Courier New',monospace",
    letterSpacing:"0.1em", cursor:"pointer",
  },

  row: { display:"flex", gap:8, flexWrap:"wrap" },

  // Yellow button — identical to the modal's Login button
  yBtn: {
    padding:"clamp(12px,2.5vw,14px) 20px",
    borderRadius:10, background:"#f5c518",
    color:"#0a0b0f", fontWeight:800,
    fontSize:"clamp(11px,2.5vw,13px)",
    fontFamily:"'Courier New',monospace", letterSpacing:"0.12em",
    boxShadow:"0 4px 18px rgba(245,197,24,0.22)",
    border:"none",
  },
  // Ghost button
  gBtn: {
    flex:1, padding:"clamp(12px,2.5vw,14px) 14px",
    borderRadius:10, background:"rgba(255,255,255,0.03)",
    border:"1px solid rgba(255,255,255,0.09)",
    color:"rgba(255,255,255,0.45)",
    fontSize:"clamp(10px,2.2vw,12px)",
    fontFamily:"'Courier New',monospace", letterSpacing:"0.12em",
    cursor:"pointer",
  },

  strength: {
    padding:"11px 13px", borderRadius:10,
    background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.06)",
  },

  spinner: {
    width:34, height:34, borderRadius:"50%",
    border:"2px solid rgba(245,197,24,0.15)",
    borderTopColor:"#f5c518",
    animation:"spin 0.8s linear infinite",
  },

  eyeBtn: {
    position:"absolute", right:10, top:"50%", transform:"translateY(-50%)",
    background:"rgba(245,197,24,0.12)", border:"1px solid rgba(245,197,24,0.3)",
    color:"rgba(245,197,24,0.8)", borderRadius:7,
    padding:"4px 7px", display:"flex", alignItems:"center", justifyContent:"center",
    cursor:"pointer",
  },
};