import { useEffect, useState, useRef } from "react";
import api from "../api/axios";

const TABS = ["Profile", "Edit", "Password"];

export default function Profile() {
  const [profile,       setProfile]       = useState(null);
  const [activeTab,     setActiveTab]     = useState("Profile");
  const [loading,       setLoading]       = useState(true);
  const [saving,        setSaving]        = useState(false);
  const [successMsg,    setSuccessMsg]    = useState("");
  const [errorMsg,      setErrorMsg]      = useState("");
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile,    setAvatarFile]    = useState(null);
  const fileInputRef = useRef();

  const [editForm, setEditForm] = useState({
    bio: "", location: "", website: "",
    twitter: "", github: "", linkedin: "",
  });
  const [passwordForm, setPasswordForm] = useState({
    current_password: "", new_password: "", confirm_password: "",
  });

  /* ── Resolve avatar URL (handle relative paths from Django) ── */
  const resolveAvatar = (url) => {
    if (!url) return null;
    if (url.startsWith("http")) return url;
    return `${import.meta.env.VITE_API_URL}${url.startsWith("/") ? "" : "/"}${url}`;
};

  useEffect(() => {
    api.get("profile/")
      .then(res => {
        setProfile(res.data);
        setEditForm({
          bio:      res.data.bio      || "",
          location: res.data.location || "",
          website:  res.data.website  || "",
          twitter:  res.data.twitter  || "",
          github:   res.data.github   || "",
          linkedin: res.data.linkedin || "",
        });
        setAvatarPreview(res.data.avatar ? resolveAvatar(res.data.avatar) : null);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const showSuccess = msg => { setSuccessMsg(msg); setErrorMsg("");   setTimeout(() => setSuccessMsg(""), 3500); };
  const showError   = msg => { setErrorMsg(msg);   setSuccessMsg(""); setTimeout(() => setErrorMsg(""),   3500); };

  const handleAvatarChange = e => {
    const file = e.target.files[0];
    if (!file) return;
    // Revoke previous blob URL to avoid memory leak
    if (avatarPreview?.startsWith("blob:")) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleRemoveAvatar = async () => {
    // Revoke blob URL if one exists
    if (avatarPreview?.startsWith("blob:")) URL.revokeObjectURL(avatarPreview);
    setAvatarPreview(null);
    setAvatarFile(null);
    // Reset the file input so the same file can be re-selected later
    if (fileInputRef.current) fileInputRef.current.value = "";
    try {
      const fd = new FormData();
      fd.append("remove_avatar", "true");
      const res = await api.patch("profile/", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setProfile(res.data);
    } catch (err) {
      console.error("Failed to remove avatar:", err);
    }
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

      // Revoke the old blob URL BEFORE updating preview
      if (avatarPreview?.startsWith("blob:")) URL.revokeObjectURL(avatarPreview);

      // Clear staged file first, then set preview from server response
      setAvatarFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

      // Always derive preview from server response after save
      setAvatarPreview(res.data.avatar ? resolveAvatar(res.data.avatar) : null);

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
        new_password:     passwordForm.new_password,
      });
      setPasswordForm({ current_password: "", new_password: "", confirm_password: "" });
      showSuccess("Password changed successfully!");
    } catch (err) {
      showError(err.response?.data?.detail || "Incorrect current password.");
    } finally { setSaving(false); }
  };

  // Cancel edit: discard staged file and revert preview to saved profile avatar
  const handleCancelEdit = () => {
    if (avatarPreview?.startsWith("blob:")) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setAvatarPreview(profile?.avatar ? resolveAvatar(profile.avatar) : null);
    setActiveTab("Profile");
  };

  const initials = profile?.username?.slice(0, 2).toUpperCase() || "??";

  /* ── Loading ── */
  if (loading) return (
    <div style={S.page}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, zIndex: 1 }}>
        <div style={S.spinner} />
        <p style={{ color: "rgba(255,255,255,0.25)", fontFamily: "'Jost',sans-serif", fontSize: 9, letterSpacing: "0.3em", margin: 0, textTransform: "uppercase" }}>Loading Profile...</p>
      </div>
    </div>
  );

  return (
    <div style={S.page}>
      <GlobalStyles />

      <div style={S.container}>

        {/* ── HEADER CARD ── */}
        <div style={S.card}>
          {/* Banner */}
          <div style={S.banner}>
            <div style={S.bannerGrid} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0) 60%, #080a0e 100%)" }} />
            <span style={S.bannerTag}>SPACE DEBRIS TRACKER</span>
          </div>

          <div style={S.headerBody}>
            {/* Avatar + user info row */}
            <div style={S.avatarRow}>
              <div style={{ position: "relative" }} className="avatar-wrap">
                <div style={S.avatarRing}>
                  {avatarPreview
                    ? <img src={avatarPreview} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    : <div style={S.avatarFallback}><span style={S.initials}>{initials}</span></div>
                  }
                </div>
                {activeTab === "Edit" && (
                  <button style={S.avatarOverlay} className="avatar-overlay" onClick={() => fileInputRef.current.click()}>
                    <CameraIcon size={16} />
                  </button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={handleAvatarChange}
                />
              </div>

              <div style={S.userInfo}>
                <h1 style={S.username}>{profile?.username}</h1>
                <p style={S.email}>{profile?.email || "No email set"}</p>
              </div>

              <span style={S.activeBadge}>ACTIVE</span>
            </div>

            {/* Stats */}
            <div style={S.statsGrid}>
              {[
                { label: "Member Since", value: profile?.date_joined ? new Date(profile.date_joined).getFullYear() : "—" },
                { label: "Location",     value: profile?.location || "—" },
                { label: "User ID",      value: `#${profile?.user || "—"}` },
              ].map(({ label, value }) => (
                <div key={label} style={S.statBox}>
                  <p style={S.statLabel}>{label}</p>
                  <p style={S.statValue}>{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── TABS ── */}
        <div style={S.tabBar}>
          {TABS.map(tab => (
            <button key={tab} onClick={() => { setActiveTab(tab); setErrorMsg(""); setSuccessMsg(""); }}
              style={activeTab === tab ? { ...S.tab, ...S.tabActive } : S.tab}
              className="prof-tab">
              {tab.toUpperCase()}
            </button>
          ))}
        </div>

        {/* ── ALERTS ── */}
        {successMsg && (
          <div style={S.alertOk}>
            <span style={{ fontSize: 10 }}>✓</span>
            <span style={{ fontSize: 11, fontFamily: "'Jost',sans-serif", fontWeight: 300, letterSpacing: "0.1em" }}>{successMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div style={S.alertErr}>
            <span style={{ fontSize: 10 }}>✕</span>
            <span style={{ fontSize: 11, fontFamily: "'Jost',sans-serif", fontWeight: 300, letterSpacing: "0.1em" }}>{errorMsg}</span>
          </div>
        )}

        {/* ── CONTENT CARD ── */}
        <div style={S.card}>

          {/* PROFILE VIEW */}
          {activeTab === "Profile" && (
            <div style={S.body}>
              <Sec title="About">
                <Row label="Bio"      value={profile?.bio}      empty="No bio added yet."  multiline />
              </Sec>
              <HR />
              <Sec title="Details">
                <Row label="Location" value={profile?.location} empty="No location set." />
                <Row label="Website"  value={profile?.website}  empty="No website set."   link />
              </Sec>
              <HR />
              <Sec title="Social Links">
                <Row label="Twitter / X" value={profile?.twitter}  empty="Not connected." link />
                <Row label="GitHub"      value={profile?.github}   empty="Not connected." link />
                <Row label="LinkedIn"    value={profile?.linkedin} empty="Not connected." link />
              </Sec>
              <ActionBtn onClick={() => setActiveTab("Edit")}>Edit Profile →</ActionBtn>
            </div>
          )}

          {/* EDIT */}
          {activeTab === "Edit" && (
            <div style={S.body}>
              <div style={S.hint}>
                <CameraIcon size={13} color="rgba(255,255,255,0.3)" />
                <span style={S.hintText}>Hover over your avatar above to change photo</span>
                {(avatarPreview || avatarFile) && (
                  <button onClick={handleRemoveAvatar} style={S.removeBtn} className="remove-btn">
                    <TrashIcon /> Remove photo
                  </button>
                )}
              </div>

              <Sec title="About You">
                <TArea  label="Bio"      value={editForm.bio}      placeholder="Tell people about yourself..."
                  onChange={v => setEditForm({ ...editForm, bio: v })} />
                <TInput label="Location" value={editForm.location} placeholder="e.g. Kathmandu, Nepal"
                  onChange={v => setEditForm({ ...editForm, location: v })} />
              </Sec>
              <HR />
              <Sec title="Website & Social">
                <TInput label="Website"     value={editForm.website}  placeholder="https://yoursite.com"
                  onChange={v => setEditForm({ ...editForm, website: v })} />
                <TInput label="Twitter / X" value={editForm.twitter}  placeholder="https://twitter.com/username"
                  onChange={v => setEditForm({ ...editForm, twitter: v })} />
                <TInput label="GitHub"      value={editForm.github}   placeholder="https://github.com/username"
                  onChange={v => setEditForm({ ...editForm, github: v })} />
                <TInput label="LinkedIn"    value={editForm.linkedin} placeholder="https://linkedin.com/in/username"
                  onChange={v => setEditForm({ ...editForm, linkedin: v })} />
              </Sec>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <GhostBtn onClick={handleCancelEdit}>Cancel</GhostBtn>
                <ActionBtn onClick={handleEditSave} disabled={saving} flex>
                  {saving ? "Saving..." : "Save Changes →"}
                </ActionBtn>
              </div>
            </div>
          )}

          {/* PASSWORD */}
          {activeTab === "Password" && (
            <div style={S.body}>
              <div style={S.hint}>
                <LockIcon size={13} color="rgba(255,255,255,0.3)" />
                <span style={S.hintText}>Choose a strong password — at least 8 characters</span>
              </div>
              <Sec title="Change Password">
                <PInput label="Current Password"     value={passwordForm.current_password}
                  onChange={v => setPasswordForm({ ...passwordForm, current_password: v })} />
                <PInput label="New Password"          value={passwordForm.new_password}
                  onChange={v => setPasswordForm({ ...passwordForm, new_password: v })} />
                <PInput label="Confirm New Password"  value={passwordForm.confirm_password}
                  onChange={v => setPasswordForm({ ...passwordForm, confirm_password: v })} />
              </Sec>
              {passwordForm.new_password && <PwStrength pw={passwordForm.new_password} />}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <GhostBtn onClick={() => setPasswordForm({ current_password: "", new_password: "", confirm_password: "" })}>Clear</GhostBtn>
                <ActionBtn
                  onClick={handlePasswordChange}
                  disabled={saving || !passwordForm.current_password || !passwordForm.new_password || !passwordForm.confirm_password}
                  flex>
                  {saving ? "Updating..." : "Update Password →"}
                </ActionBtn>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════
   REUSABLE PRIMITIVES
   ════════════════════════════════════════ */

function Sec({ title, children }) {
  return (
    <div>
      <p style={S.secTitle}>{title}</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>{children}</div>
    </div>
  );
}

function HR() {
  return <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)", margin: "2px 0" }} />;
}

function Row({ label, value, empty, multiline, link }) {
  return (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
      <span style={S.rowLabel}>{label}</span>
      {value
        ? link
          ? <a href={value} target="_blank" rel="noreferrer" style={S.rowLink}>{value}</a>
          : <p style={{ ...S.rowVal, whiteSpace: multiline ? "pre-wrap" : "normal", wordBreak: "break-word", margin: 0 }}>{value}</p>
        : <p style={{ ...S.rowEmpty, margin: 0 }}>{empty}</p>
      }
    </div>
  );
}

function TInput({ label, value, placeholder, onChange }) {
  return (
    <div style={S.fieldWrap}>
      <label style={S.fieldLabel}>{label}</label>
      <input value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)}
        className="prof-input" style={S.input} />
    </div>
  );
}

function TArea({ label, value, placeholder, onChange }) {
  return (
    <div style={S.fieldWrap}>
      <label style={S.fieldLabel}>{label}</label>
      <textarea value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)}
        rows={3} className="prof-input" style={{ ...S.input, resize: "none", lineHeight: 1.65 }} />
    </div>
  );
}

function PInput({ label, value, onChange }) {
  const [show, setShow] = useState(false);
  return (
    <div style={S.fieldWrap}>
      <label style={S.fieldLabel}>{label}</label>
      <div style={{ position: "relative" }}>
        <input type={show ? "text" : "password"} value={value} onChange={e => onChange(e.target.value)}
          placeholder="••••••••" className="prof-input" style={{ ...S.input, paddingRight: 48 }} />
        <button type="button" onClick={() => setShow(!show)} style={S.eyeBtn} className="eye-btn">
          {show ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
    </div>
  );
}

function PwStrength({ pw }) {
  const checks = [
    { l: "8+ chars",  ok: pw.length >= 8 },
    { l: "Uppercase", ok: /[A-Z]/.test(pw) },
    { l: "Number",    ok: /[0-9]/.test(pw) },
    { l: "Special",   ok: /[^A-Za-z0-9]/.test(pw) },
  ];
  const score = checks.filter(c => c.ok).length;
  const color = ["#ef4444","#f59e0b","rgba(255,255,255,0.6)","rgba(255,255,255,0.8)"][score - 1] || "rgba(255,255,255,0.06)";
  const label = ["Weak","Fair","Good","Strong"][score - 1] || "—";
  return (
    <div style={{ padding: "13px 16px", backgroundColor: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
      <div style={{ display: "flex", gap: 4, marginBottom: 10 }}>
        {[0, 1, 2, 3].map(i => (
          <div key={i} style={{ flex: 1, height: 2, background: i < score ? color : "rgba(255,255,255,0.07)", transition: "background 0.3s" }} />
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <span style={{ fontSize: 9, fontFamily: "'Jost',sans-serif", fontWeight: 300, color: "rgba(255,255,255,0.3)", letterSpacing: "0.15em", textTransform: "uppercase" }}>
          Strength: <span style={{ color: "rgba(255,255,255,0.6)" }}>{label}</span>
        </span>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {checks.map(c => (
            <span key={c.l} style={{ fontSize: 9, fontFamily: "'Jost',sans-serif", fontWeight: 300, letterSpacing: "0.1em", color: c.ok ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.15)" }}>
              {c.ok ? "✓" : "○"} {c.l}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Buttons ── */
function ActionBtn({ children, onClick, disabled, flex }) {
  return (
    <button onClick={onClick} disabled={disabled} className="action-btn"
      style={{
        ...S.actionBtn,
        ...(flex ? { flex: 1 } : { width: "100%" }),
        opacity: disabled ? 0.4 : 1,
        cursor:  disabled ? "not-allowed" : "pointer",
      }}>
      {children}
    </button>
  );
}

function GhostBtn({ children, onClick }) {
  return (
    <button onClick={onClick} className="ghost-btn" style={S.ghostBtn}>{children}</button>
  );
}

/* ── Icons ── */
function CameraIcon({ size = 20, color = "rgba(255,255,255,0.5)" }) {
  return (
    <svg width={size} height={size} fill="none" stroke={color} strokeWidth="1.5" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z" />
    </svg>
  );
}
function LockIcon({ size = 20, color = "rgba(255,255,255,0.3)" }) {
  return (
    <svg width={size} height={size} fill="none" stroke={color} strokeWidth="1.5" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
    </svg>
  );
}
function TrashIcon() {
  return (
    <svg width={11} height={11} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
    </svg>
  );
}
function EyeIcon() {
  return (
    <svg width={14} height={14} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </svg>
  );
}
function EyeOffIcon() {
  return (
    <svg width={14} height={14} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
    </svg>
  );
}

/* ── Global CSS ── */
function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@200;300;400;500&display=swap');
      *, *::before, *::after { box-sizing: border-box; }

      input:-webkit-autofill,
      input:-webkit-autofill:hover,
      input:-webkit-autofill:focus {
        -webkit-box-shadow: 0 0 0 1000px #080a0e inset !important;
        -webkit-text-fill-color: rgba(255,255,255,0.75) !important;
        caret-color: rgba(255,255,255,0.6);
      }

      .prof-input::placeholder { color: rgba(255,255,255,0.18) !important; font-family: 'Jost',sans-serif; }
      .prof-input:focus {
        outline: none;
        border-color: rgba(255,255,255,0.22) !important;
        background: rgba(255,255,255,0.04) !important;
      }

      .prof-tab { transition: all 0.2s ease; }
      .prof-tab:hover { color: rgba(255,255,255,0.65) !important; }

      .action-btn { transition: all 0.25s ease; }
      .action-btn:not(:disabled):hover {
        background: rgba(255,255,255,0.1) !important;
        border-color: rgba(255,255,255,0.3) !important;
        color: rgba(255,255,255,0.95) !important;
        transform: translateY(-1px);
      }
      .action-btn:not(:disabled):active { transform: translateY(0); }

      .ghost-btn { transition: all 0.2s ease; }
      .ghost-btn:hover {
        background: rgba(255,255,255,0.04) !important;
        border-color: rgba(255,255,255,0.15) !important;
        color: rgba(255,255,255,0.65) !important;
      }

      .eye-btn { transition: background 0.2s; }
      .eye-btn:hover { background: rgba(255,255,255,0.08) !important; }

      .remove-btn { transition: all 0.2s; }
      .remove-btn:hover { background: rgba(239,68,68,0.12) !important; border-color: rgba(239,68,68,0.3) !important; }

      .avatar-wrap .avatar-overlay { opacity: 0; transition: opacity 0.2s; }
      .avatar-wrap:hover .avatar-overlay { opacity: 1 !important; }

      @keyframes spin    { to { transform: rotate(360deg); } }
      @keyframes fadeUp  { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
      @keyframes fadeIn  { from { opacity:0; } to { opacity:1; } }
    `}</style>
  );
}

/* ════════════════════════════════════════
   STYLE TOKENS
   ════════════════════════════════════════ */
const S = {
  page: {
    minHeight: "100vh",
    background: "#000",
    display: "flex", alignItems: "flex-start", justifyContent: "center",
    padding: "clamp(24px,5vw,56px) clamp(16px,4vw,24px)",
    position: "relative",
    fontFamily: "'Jost',sans-serif",
  },

  container: {
    width: "100%", maxWidth: 560,
    display: "flex", flexDirection: "column", gap: 10,
    position: "relative", zIndex: 1,
    animation: "fadeUp 0.35s ease both",
  },

  /* ── Card ── */
  card: {
    background: "rgba(255,255,255,0.02)",
    border: "1px solid rgba(255,255,255,0.06)",
    overflow: "hidden",
  },

  /* ── Banner ── */
  banner: {
    height: "clamp(50px,9vw,72px)",
    background: "#050507",
    position: "relative", overflow: "hidden",
  },
  bannerGrid: {
    position: "absolute", inset: 0,
    backgroundImage: "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
    backgroundSize: "40px 40px",
  },
  bannerTag: {
    position: "absolute", top: 8, right: 14,
    fontSize: 8, letterSpacing: "0.3em", color: "rgba(255,255,255,0.15)",
    fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase",
  },

  /* ── Header body ── */
  headerBody: { padding: "clamp(10px,3vw,16px) clamp(16px,4vw,24px) clamp(14px,3vw,20px)" },

  avatarRow: {
    display: "flex", alignItems: "flex-end", gap: "clamp(12px,3vw,18px)",
    marginTop: "clamp(-24px,-4.5vw,-36px)", marginBottom: "clamp(14px,3vw,18px)",
  },

  avatarRing: {
    width: "clamp(60px,13vw,82px)", height: "clamp(60px,13vw,82px)",
    border: "2px solid rgba(255,255,255,0.1)",
    overflow: "hidden", flexShrink: 0,
    boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
  },
  avatarFallback: {
    width: "100%", height: "100%",
    background: "#0a0a0a",
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  initials: {
    fontSize: "clamp(18px,3.5vw,24px)", fontWeight: 300,
    color: "rgba(255,255,255,0.6)", fontFamily: "'Cormorant Garamond',serif",
    letterSpacing: "0.04em",
  },
  avatarOverlay: {
    position: "absolute", inset: 0,
    background: "rgba(0,0,0,0.65)",
    border: "none",
    display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
  },

  userInfo: { flex: 1, minWidth: 0, paddingTop: "clamp(20px,4vw,30px)" },
  username: {
    margin: "0 0 4px", fontSize: "clamp(15px,3.5vw,20px)", fontWeight: 300,
    color: "rgba(255,255,255,0.9)", letterSpacing: "-0.01em",
    fontFamily: "'Cormorant Garamond',serif",
    whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
  },
  email: {
    margin: 0, fontSize: "clamp(9px,1.8vw,11px)",
    color: "rgba(255,255,255,0.28)", fontFamily: "'Jost',sans-serif", fontWeight: 300,
    letterSpacing: "0.05em",
    whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
  },
  activeBadge: {
    flexShrink: 0, padding: "3px 10px",
    fontSize: 8, fontFamily: "'Jost',sans-serif", fontWeight: 300, letterSpacing: "0.22em",
    border: "1px solid rgba(34,197,94,0.3)", color: "rgba(34,197,94,0.65)",
    background: "rgba(34,197,94,0.06)", alignSelf: "flex-start",
    marginTop: "clamp(26px,5vw,38px)", textTransform: "uppercase",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(110px,1fr))",
    gap: 8,
  },
  statBox: {
    background: "rgba(255,255,255,0.015)", border: "1px solid rgba(255,255,255,0.05)",
    padding: "10px 12px",
  },
  statLabel: {
    margin: "0 0 5px", fontSize: 8, letterSpacing: "0.22em",
    color: "rgba(255,255,255,0.22)", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase",
  },
  statValue: {
    margin: 0, fontSize: "clamp(13px,2.5vw,16px)", fontWeight: 300,
    color: "rgba(255,255,255,0.72)", fontFamily: "'Cormorant Garamond',serif",
  },

  /* ── Tabs ── */
  tabBar: {
    display: "flex", gap: 4,
    background: "rgba(255,255,255,0.02)",
    border: "1px solid rgba(255,255,255,0.06)",
    padding: 4,
  },
  tab: {
    flex: 1, padding: "clamp(8px,2vw,10px) 6px",
    border: "1px solid transparent",
    background: "transparent",
    color: "rgba(255,255,255,0.28)", fontSize: "clamp(8px,1.8vw,9px)",
    fontFamily: "'Jost',sans-serif", fontWeight: 300, letterSpacing: "0.2em",
    textTransform: "uppercase", cursor: "pointer",
  },
  tabActive: {
    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.15)",
    color: "rgba(255,255,255,0.85)",
  },

  /* ── Alerts ── */
  alertOk: {
    display: "flex", alignItems: "center", gap: 8, padding: "11px 16px",
    background: "rgba(34,197,94,0.05)", border: "1px solid rgba(34,197,94,0.2)",
    color: "rgba(34,197,94,0.8)", animation: "fadeUp 0.25s ease both",
  },
  alertErr: {
    display: "flex", alignItems: "center", gap: 8, padding: "11px 16px",
    background: "rgba(239,68,68,0.05)", border: "1px solid rgba(239,68,68,0.2)",
    color: "rgba(239,68,68,0.8)", animation: "fadeUp 0.25s ease both",
  },

  /* ── Body ── */
  body: { padding: "clamp(18px,4vw,24px)", display: "flex", flexDirection: "column", gap: 16 },
  secTitle: {
    margin: "0 0 12px", fontSize: 9, letterSpacing: "0.28em",
    color: "rgba(255,255,255,0.25)", fontFamily: "'Jost',sans-serif",
    fontWeight: 300, textTransform: "uppercase",
  },

  rowLabel: {
    fontSize: 9, color: "rgba(255,255,255,0.25)", fontFamily: "'Jost',sans-serif",
    fontWeight: 300, letterSpacing: "0.14em", textTransform: "uppercase",
    width: 90, flexShrink: 0, paddingTop: 2,
  },
  rowVal:   { fontSize: 13, color: "rgba(255,255,255,0.68)", fontFamily: "'Jost',sans-serif", fontWeight: 300 },
  rowLink:  { fontSize: 13, color: "rgba(255,255,255,0.5)",  fontFamily: "'Jost',sans-serif", fontWeight: 300, wordBreak: "break-all", textDecoration: "none" },
  rowEmpty: { fontSize: 13, color: "rgba(255,255,255,0.15)", fontStyle: "italic", fontFamily: "'Jost',sans-serif", fontWeight: 300 },

  fieldWrap:  { display: "flex", flexDirection: "column", gap: 7 },
  fieldLabel: {
    fontSize: 9, letterSpacing: "0.22em", textTransform: "uppercase",
    color: "rgba(255,255,255,0.28)", fontFamily: "'Jost',sans-serif", fontWeight: 300,
  },
  input: {
    width: "100%",
    background: "rgba(255,255,255,0.02)",
    border: "1px solid rgba(255,255,255,0.08)",
    padding: "clamp(10px,2.5vw,12px) 14px",
    fontSize: 13, color: "rgba(255,255,255,0.75)",
    fontFamily: "'Jost',sans-serif", fontWeight: 300,
    transition: "border-color 0.2s, background 0.2s",
    outline: "none",
  },

  hint: {
    display: "flex", alignItems: "center", gap: 9, flexWrap: "wrap",
    padding: "10px 14px",
    background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
    borderLeft: "1px solid rgba(255,255,255,0.15)",
  },
  hintText: {
    flex: 1, fontSize: 11, color: "rgba(255,255,255,0.28)",
    fontFamily: "'Jost',sans-serif", fontWeight: 300, letterSpacing: "0.03em",
  },
  removeBtn: {
    display: "flex", alignItems: "center", gap: 6,
    padding: "5px 10px",
    background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.2)",
    color: "rgba(239,68,68,0.65)", fontSize: 9, fontFamily: "'Jost',sans-serif",
    fontWeight: 300, letterSpacing: "0.12em", textTransform: "uppercase", cursor: "pointer",
  },

  /* ── Action button ── */
  actionBtn: {
    padding: "clamp(11px,2.5vw,13px) 20px",
    background: "rgba(255,255,255,0.05)",
    color: "rgba(255,255,255,0.75)",
    border: "1px solid rgba(255,255,255,0.15)",
    fontSize: "clamp(9px,2vw,10px)",
    fontFamily: "'Jost',sans-serif", fontWeight: 300, letterSpacing: "0.2em",
    textTransform: "uppercase",
  },
  ghostBtn: {
    flex: 1,
    padding: "clamp(11px,2.5vw,13px) 14px",
    background: "transparent",
    border: "1px solid rgba(255,255,255,0.07)",
    color: "rgba(255,255,255,0.3)",
    fontSize: "clamp(9px,2vw,10px)",
    fontFamily: "'Jost',sans-serif", fontWeight: 300, letterSpacing: "0.18em",
    textTransform: "uppercase", cursor: "pointer",
  },

  eyeBtn: {
    position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)",
    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
    color: "rgba(255,255,255,0.4)", padding: "4px 7px",
    display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
  },

  spinner: {
    width: 28, height: 28, borderRadius: "50%",
    border: "1px solid rgba(255,255,255,0.08)",
    borderTopColor: "rgba(255,255,255,0.5)",
    animation: "spin 0.8s linear infinite",
  },
};