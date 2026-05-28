import { useState, useEffect, useCallback, useRef } from "react";

const AccessibilityToolbar = () => {
  const [isOpen, setIsOpen]             = useState(false);
  const [theme, setTheme]               = useState("dark");
  const [fontSize, setFontSize]         = useState(100);
  const [contrast, setContrast]         = useState("normal");
  const [dyslexia, setDyslexia]         = useState(false);
  const [pauseAnim, setPauseAnim]       = useState(false);
  const [ttsActive, setTtsActive]       = useState(false);
  const [ttsSpeed, setTtsSpeed]         = useState(1);
  const [ttsSpeaking, setTtsSpeaking]   = useState(false);
  const [focusMode, setFocusMode]       = useState(false);
  const [readingRuler, setReadingRuler] = useState(false);
  const [hideImages, setHideImages]     = useState(false);
  const [lineHeight, setLineHeight]     = useState(1.5);
  const [hlHeadings, setHlHeadings]     = useState(false);
  const [dictActive, setDictActive]     = useState(false);
  const [dictWord, setDictWord]         = useState(null);
  const [saving, setSaving]             = useState(false);
  const [toastMsg, setToastMsg]         = useState("");
  const rulerRef                        = useRef(null);
  const styleRef                        = useRef(null);

  // ── Inject one controlled <style> tag into <head> ────────────────────────
  useEffect(() => {
    const el = document.createElement("style");
    el.id = "a11y-dynamic";
    document.head.appendChild(el);
    styleRef.current = el;
    return () => { el.remove(); };
  }, []);

  // ── Re-write all page-level overrides whenever settings change ───────────
  useEffect(() => {
    if (!styleRef.current) return;

    // ── THEME ──────────────────────────────────────────────────────────────
    // Your CSS already has html.light-mode { filter: invert(1) hue-rotate(180deg) }
    // and keeps images normal. We reuse that exact mechanism.
    const root = document.documentElement;

    // Remove all theme classes first
    root.classList.remove("light-mode", "a11y-sepia");

    if (theme === "light") {
      root.classList.add("light-mode");        // your own CSS handles this ✓
    } else if (theme === "sepia") {
      root.classList.add("a11y-sepia");
    }
    // dark = default, no class needed

    // ── FONT SIZE ──────────────────────────────────────────────────────────
    // Your :root sets color + font but body/components use px classes.
    // We target every text element explicitly with px values.
    // Toolbar (#a11y-root) is excluded via :not() selectors.
    const base = Math.round((fontSize / 100) * 16); // 100% = 16px
    const fontCSS = fontSize === 100 ? "" : `
      body p:not(#a11y-root *),
      body span:not(#a11y-root *),
      body li:not(#a11y-root *),
      body a:not(#a11y-root *),
      body label:not(#a11y-root *),
      body td:not(#a11y-root *),
      body th:not(#a11y-root *) {
        font-size: ${base}px !important;
      }
      body h1:not(#a11y-root *) { font-size: ${Math.round(base * 2)}px    !important; }
      body h2:not(#a11y-root *) { font-size: ${Math.round(base * 1.6)}px  !important; }
      body h3:not(#a11y-root *) { font-size: ${Math.round(base * 1.35)}px !important; }
      body h4:not(#a11y-root *) { font-size: ${Math.round(base * 1.15)}px !important; }
    `;

    // ── LINE HEIGHT ────────────────────────────────────────────────────────
    const lhCSS = lineHeight === 1.5 ? "" : `
      body p:not(#a11y-root *),
      body li:not(#a11y-root *),
      body span:not(#a11y-root *) {
        line-height: ${lineHeight} !important;
      }
    `;

    // ── CONTRAST ──────────────────────────────────────────────────────────
    // Applied on <html> but only for contrast — doesn't break theme
    let contrastCSS = "";
    if (contrast === "high") contrastCSS = `html { filter: contrast(1.5) brightness(1.08) !important; }`;
    if (contrast === "low")  contrastCSS = `html { filter: contrast(0.6) brightness(0.9) !important; }`;
    // Note: sepia + contrast both set filter on html, sepia handled via class below

    // ── SEPIA ─────────────────────────────────────────────────────────────
    const sepiaCSS = `
      html.a11y-sepia,
      html.a11y-sepia body,
      html.a11y-sepia #root {
        background: #f5efe0 !important;
        color: #3b2a1a !important;
      }
      html.a11y-sepia body * { color: #3b2a1a !important; }
      html.a11y-sepia img,
      html.a11y-sepia video { filter: sepia(0.3); }
    `;

    // ── DYSLEXIA ──────────────────────────────────────────────────────────
    const dyslexiaCSS = dyslexia ? `
      @import url('https://fonts.googleapis.com/css2?family=Lexend:wght@300;400;500;600&display=swap');
      body p:not(#a11y-root *),
      body li:not(#a11y-root *),
      body span:not(#a11y-root *),
      body h1:not(#a11y-root *),
      body h2:not(#a11y-root *),
      body h3:not(#a11y-root *),
      body h4:not(#a11y-root *),
      body a:not(#a11y-root *),
      body label:not(#a11y-root *) {
        font-family: 'Lexend', sans-serif !important;
        letter-spacing: 0.06em !important;
        word-spacing: 0.12em !important;
      }
    ` : "";

    // ── PAUSE ANIMATIONS ─────────────────────────────────────────────────
    const pauseCSS = pauseAnim ? `
      body *:not(#a11y-root):not(#a11y-root *) {
        animation-play-state: paused !important;
        animation-duration: 0.001ms !important;
        transition-duration: 0.001ms !important;
      }
    ` : "";

    // ── FOCUS MODE ────────────────────────────────────────────────────────
    // FIXED: only dim specific text tags, NOT whole containers/divs
    // This prevents the blank white page issue
    const focusCSS = focusMode ? `
      body p:not(#a11y-root *),
      body li:not(#a11y-root *),
      body h1:not(#a11y-root *),
      body h2:not(#a11y-root *),
      body h3:not(#a11y-root *),
      body h4:not(#a11y-root *) {
        opacity: 0.2;
        transition: opacity 0.15s ease;
      }
      body p:not(#a11y-root *):hover,
      body li:not(#a11y-root *):hover,
      body h1:not(#a11y-root *):hover,
      body h2:not(#a11y-root *):hover,
      body h3:not(#a11y-root *):hover,
      body h4:not(#a11y-root *):hover {
        opacity: 1 !important;
      }
    ` : "";

    // ── HIDE IMAGES ───────────────────────────────────────────────────────
    const hideImgCSS = hideImages ? `
      body img:not(#a11y-root img) {
        opacity: 0.07 !important;
        filter: grayscale(1) !important;
        outline: 2px dashed #555 !important;
      }
    ` : "";

    // ── HIGHLIGHT HEADINGS ────────────────────────────────────────────────
    const hlCSS = hlHeadings ? `
      body h1:not(#a11y-root *),
      body h2:not(#a11y-root *),
      body h3:not(#a11y-root *),
      body h4:not(#a11y-root *) {
        border-left: 3px solid rgba(255,255,255,0.5) !important;
        padding-left: 10px !important;
      }
    ` : "";

    // Write everything at once
    styleRef.current.textContent = [
      sepiaCSS, fontCSS, lhCSS, contrastCSS,
      dyslexiaCSS, pauseCSS, focusCSS, hideImgCSS, hlCSS,
    ].join("\n");

  }, [theme, fontSize, lineHeight, contrast, dyslexia,
      pauseAnim, focusMode, hideImages, hlHeadings]);

  // ── Reading Ruler ─────────────────────────────────────────────────────────
  useEffect(() => {
    const ruler = rulerRef.current;
    if (!ruler) return;
    if (!readingRuler) { ruler.style.display = "none"; return; }
    ruler.style.display = "block";
    const move = (e) => { ruler.style.top = `${e.clientY}px`; };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, [readingRuler]);

  // ── TTS ───────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!ttsActive) { window.speechSynthesis?.cancel(); setTtsSpeaking(false); return; }
    const handle = () => {
      const sel = window.getSelection()?.toString().trim();
      if (!sel) return;
      window.speechSynthesis.cancel();
      const utt   = new SpeechSynthesisUtterance(sel);
      utt.rate    = ttsSpeed;
      utt.onstart = () => setTtsSpeaking(true);
      utt.onend   = () => setTtsSpeaking(false);
      utt.onerror = () => setTtsSpeaking(false);
      window.speechSynthesis.speak(utt);
    };
    document.addEventListener("mouseup", handle);
    return () => document.removeEventListener("mouseup", handle);
  }, [ttsActive, ttsSpeed]);

  // ── Dictionary ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!dictActive) { setDictWord(null); return; }
    const handle = async (e) => {
      if (e.target.closest("#a11y-root")) return;
      const word = window.getSelection()?.toString().trim();
      if (!word || word.includes(" ") || word.length > 30) return;
      setDictWord({ word, def: "Loading…", x: e.clientX, y: e.clientY });
      try {
        const res  = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
        const data = await res.json();
        const def  = data?.[0]?.meanings?.[0]?.definitions?.[0]?.definition ?? "No definition found.";
        const pos  = data?.[0]?.meanings?.[0]?.partOfSpeech ?? "";
        setDictWord((d) => d ? { ...d, def, pos } : null);
      } catch { setDictWord((d) => d ? { ...d, def: "Could not fetch." } : null); }
    };
    document.addEventListener("mouseup", handle);
    return () => document.removeEventListener("mouseup", handle);
  }, [dictActive]);

  useEffect(() => {
    if (!dictWord) return;
    const close = (e) => { if (!e.target.closest("#a11y-dict-popup")) setDictWord(null); };
    const t = setTimeout(() => document.addEventListener("mousedown", close), 100);
    return () => { clearTimeout(t); document.removeEventListener("mousedown", close); };
  }, [dictWord]);

  // ── Load from Django ──────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/accessibility/preferences/", { credentials: "include" });
        if (!res.ok) return;
        const d = await res.json();
        if (d.theme       != null) setTheme(d.theme);
        if (d.font_size   != null) setFontSize(Number(d.font_size));
        if (d.contrast    != null) setContrast(d.contrast);
        if (d.dyslexia    != null) setDyslexia(Boolean(d.dyslexia));
        if (d.pause_anim  != null) setPauseAnim(Boolean(d.pause_anim));
        if (d.focus_mode  != null) setFocusMode(Boolean(d.focus_mode));
        if (d.hide_images != null) setHideImages(Boolean(d.hide_images));
        if (d.hl_headings != null) setHlHeadings(Boolean(d.hl_headings));
        if (d.line_height != null) setLineHeight(Number(d.line_height));
        if (d.tts_speed   != null) setTtsSpeed(Number(d.tts_speed));
      } catch (_) {}
    })();
  }, []);

  // ── Save — 403 fix ────────────────────────────────────────────────────────
  // Your site uses Django's CSRF cookie. We read it three ways as fallback.
  const getCsrf = () => {
    const fromCookie = document.cookie
      .split("; ")
      .find((r) => r.startsWith("csrftoken="))
      ?.split("=")[1];
    if (fromCookie) return fromCookie;
    return document.querySelector("[name=csrfmiddlewaretoken]")?.value
      ?? document.querySelector("meta[name=csrf-token]")?.content
      ?? "";
  };

  const savePreferences = useCallback(async () => {
    setSaving(true);
    const timer = setTimeout(() => { setSaving(false); showToast("Timed out"); }, 8000);
    try {
      const csrf = getCsrf();
      if (!csrf) {
        clearTimeout(timer);
        setSaving(false);
        showToast("CSRF token missing — check settings.py");
        console.error("No CSRF token found. Make sure CSRF_COOKIE_HTTPONLY = False is in settings.py");
        return;
      }
      const res = await fetch("/api/accessibility/preferences/", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CSRFToken": csrf },
        credentials: "include",
        body: JSON.stringify({
          theme, font_size: fontSize, contrast,
          dyslexia, pause_anim: pauseAnim,
          focus_mode: focusMode, hide_images: hideImages,
          hl_headings: hlHeadings, line_height: lineHeight,
          tts_speed: ttsSpeed, sepia: theme === "sepia",
        }),
      });
      clearTimeout(timer);
      if (res.ok) {
        showToast("Saved ✓");
      } else if (res.status === 403) {
        console.error("403: CSRF_COOKIE_HTTPONLY must be False in settings.py");
        showToast("403 — CSRF issue, see console");
      } else {
        const txt = await res.text().catch(() => "");
        console.error(`Save error ${res.status}:`, txt);
        showToast(`Error ${res.status}`);
      }
    } catch (e) {
      clearTimeout(timer);
      console.error("Save network error:", e);
      showToast("Network error");
    } finally {
      clearTimeout(timer);
      setSaving(false);
    }
  }, [theme, fontSize, contrast, dyslexia, pauseAnim,
      focusMode, hideImages, hlHeadings, lineHeight, ttsSpeed]);

  const handleReset = () => {
    // Remove theme class on reset
    document.documentElement.classList.remove("light-mode", "a11y-sepia");
    setTheme("dark"); setFontSize(100); setContrast("normal");
    setDyslexia(false); setPauseAnim(false); setTtsActive(false);
    setFocusMode(false); setHideImages(false);
    setLineHeight(1.5); setHlHeadings(false); setTtsSpeed(1);
    setDictActive(false); setReadingRuler(false);
    window.speechSynthesis?.cancel();
    showToast("Reset ✓");
  };

  const showToast = (msg) => { setToastMsg(msg); setTimeout(() => setToastMsg(""), 3000); };
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  useEffect(() => {
    const h = (e) => { if (e.altKey && e.key === "a") setIsOpen((o) => !o); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  // ── Tiny sub-components (use inline fontSize to stay immune to scaling) ───
  const Label = ({ children }) => (
    <p style={{ fontSize: 10, lineHeight: "normal" }}
      className="font-semibold uppercase tracking-widest text-zinc-600 mb-1.5">
      {children}
    </p>
  );

  const Toggle = ({ label, desc, checked, onChange, icon }) => (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-zinc-500 flex-none">{icon}</span>
        <div>
          <p style={{ fontSize: 12, lineHeight: "normal" }}
            className="font-medium text-zinc-200">{label}</p>
          {desc && <p style={{ fontSize: 10, lineHeight: "normal" }}
            className="text-zinc-600 mt-0.5">{desc}</p>}
        </div>
      </div>
      <button role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
        className={`flex-none w-9 h-5 rounded-full relative transition-colors focus:outline-none
          ${checked ? "bg-white" : "bg-zinc-800 border border-zinc-700"}`}>
        <span className={`absolute top-0.5 w-4 h-4 rounded-full shadow transition-all
          ${checked ? "left-[18px] bg-black" : "left-0.5 bg-zinc-600"}`} />
      </button>
    </div>
  );

  const Divider = () => <div className="border-t border-zinc-900" />;

  return (
    <>
      {/* Static toolbar styles only — NO page overrides here */}
      <style>{`
        #a11y-root, #a11y-root * {
          font-size: 13px !important;
          line-height: normal !important;
          letter-spacing: normal !important;
          font-family: ui-sans-serif, system-ui, sans-serif !important;
          opacity: 1 !important;
          filter: none !important;
          animation-play-state: running !important;
          transition-duration: 0.2s !important;
        }
        #a11y-ruler {
          display: none; position: fixed; left: 0; right: 0; height: 36px;
          transform: translateY(-50%);
          background: rgba(255,255,255,0.05);
          border-top: 1.5px solid rgba(255,255,255,0.15);
          border-bottom: 1.5px solid rgba(255,255,255,0.15);
          pointer-events: none; z-index: 8888;
        }
        #a11y-dict-popup {
          position: fixed; z-index: 10000;
          background: #18181b; border: 1px solid #3f3f46;
          border-radius: 10px; padding: 10px 12px;
          max-width: 220px; box-shadow: 0 8px 32px rgba(0,0,0,0.7);
          font-family: ui-sans-serif, system-ui, sans-serif;
        }
        @keyframes a11ySlide {
          from { opacity:0; transform:translateX(-12px); }
          to   { opacity:1; transform:translateX(0); }
        }
        .a11y-panel { animation: a11ySlide 0.18s cubic-bezier(.22,1,.36,1) forwards !important; }
        @keyframes a11yPulse {
          0%  { box-shadow: 0 0 0 0 rgba(255,255,255,0.18); }
          70% { box-shadow: 0 0 0 8px rgba(255,255,255,0); }
          100%{ box-shadow: 0 0 0 0 rgba(255,255,255,0); }
        }
        .a11y-fab:not(.open) { animation: a11yPulse 3s ease-out infinite !important; }
        .a11y-scroll::-webkit-scrollbar { width: 3px; }
        .a11y-scroll::-webkit-scrollbar-track { background: transparent; }
        .a11y-scroll::-webkit-scrollbar-thumb { background: #3f3f46; border-radius: 99px; }
      `}</style>

      {/* Reading ruler */}
      <div id="a11y-ruler" ref={rulerRef} />

      {/* Dictionary popup */}
      {dictWord && (
        <div id="a11y-dict-popup" style={{
          top:  Math.min(dictWord.y + 14, window.innerHeight - 140),
          left: Math.min(dictWord.x, window.innerWidth - 240),
        }}>
          <p style={{ fontWeight: 700, color: "#fff", marginBottom: 4, fontSize: 13, lineHeight: "normal" }}>
            {dictWord.word}
            {dictWord.pos && (
              <span style={{ fontWeight: 400, fontSize: 11, color: "#71717a", marginLeft: 6 }}>
                {dictWord.pos}
              </span>
            )}
          </p>
          <p style={{ fontSize: 12, color: "#a1a1aa", margin: 0, lineHeight: 1.5 }}>{dictWord.def}</p>
        </div>
      )}

      {/* ══ TOOLBAR ROOT — completely immune to all page-level CSS ══ */}
      <div id="a11y-root">

        {/* FAB */}
        <button
          aria-label="Toggle Accessibility Toolbar (Alt+A)"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((o) => !o)}
          className={`a11y-fab ${isOpen ? "open" : ""} fixed bottom-6 left-6 z-[9999]
            w-11 h-11 rounded-full flex items-center justify-center
            bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-zinc-500
            text-white shadow-2xl active:scale-95 focus:outline-none`}
          style={{ transition: "all 0.2s" }}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 20, height: 20, flexShrink: 0 }}>
            <circle cx="12" cy="4" r="2"/>
            <path d="M15.89 8.11A1 1 0 0 0 15 8h-4l-.38-1.5A1 1 0 0 0 9.65 6H7a1 1 0 0 0 0 2h1.85l.76 3H8a1 1 0 0 0-.95.68l-2 6A1 1 0 0 0 6 19h1a1 1 0 0 0 .95-.68L9.72 13H11v1a1 1 0 0 0 .29.71l4 4a1 1 0 0 0 1.42-1.42L13 13.59V12h2a1 1 0 0 0 .97-.76l1-4a1 1 0 0 0-.08-.13z"/>
          </svg>
        </button>

        {/* Panel */}
        {isOpen && (
          <div role="dialog" aria-label="Accessibility Settings"
            className="a11y-panel fixed bottom-20 left-6 z-[9998] w-64 rounded-2xl
              shadow-2xl overflow-hidden bg-zinc-950 border border-zinc-800 text-zinc-100">

            {/* Header */}
            <div className="flex items-center justify-between px-3 py-2.5 bg-zinc-900 border-b border-zinc-800">
              <span className="font-semibold tracking-widest uppercase text-zinc-400 flex items-center gap-1.5"
                style={{ fontSize: 11 }}>
                <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 14, height: 14 }}>
                  <circle cx="12" cy="4" r="2"/>
                  <path d="M15.89 8.11A1 1 0 0 0 15 8h-4l-.38-1.5A1 1 0 0 0 9.65 6H7a1 1 0 0 0 0 2h1.85l.76 3H8a1 1 0 0 0-.95.68l-2 6A1 1 0 0 0 6 19h1a1 1 0 0 0 .95-.68L9.72 13H11v1a1 1 0 0 0 .29.71l4 4a1 1 0 0 0 1.42-1.42L13 13.59V12h2a1 1 0 0 0 .97-.76l1-4a1 1 0 0 0-.08-.13z"/>
                </svg>
                Accessibility
              </span>
              <button onClick={() => setIsOpen(false)} aria-label="Close"
                className="text-zinc-600 hover:text-zinc-300 focus:outline-none"
                style={{ transition: "color 0.15s" }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                  style={{ width: 14, height: 14 }}>
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <div className="a11y-scroll overflow-y-auto p-3 space-y-4" style={{ maxHeight: "78vh" }}>

              {/* ── THEME ── */}
              <section>
                <Label>Theme</Label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: "dark",  label: "Dark",  emoji: "🌙" },
                    { id: "light", label: "Light", emoji: "☀️" },
                    { id: "sepia", label: "Sepia", emoji: "📖" },
                  ].map((opt) => (
                    <button key={opt.id} onClick={() => setTheme(opt.id)}
                      aria-pressed={theme === opt.id}
                      style={{ fontSize: 10 }}
                      className={`flex flex-col items-center gap-1 py-2 rounded-lg
                        font-medium border focus:outline-none
                        ${theme === opt.id
                          ? "bg-white text-black border-white"
                          : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-600"
                        }`}>
                      <span style={{ fontSize: 15 }}>{opt.emoji}</span>
                      {opt.label}
                    </button>
                  ))}
                </div>
              </section>

              {/* ── FONT SIZE ── */}
              <section>
                <Label>Font Size — <span className="text-zinc-300 font-bold">{fontSize}%</span></Label>
                <div className="flex items-center gap-2">
                  <button onClick={() => setFontSize((s) => clamp(s - 10, 80, 150))}
                    disabled={fontSize <= 80} style={{ fontSize: 11 }}
                    className="flex-none w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800
                      flex items-center justify-center text-zinc-300 font-bold
                      hover:bg-zinc-800 hover:text-white disabled:opacity-25 focus:outline-none">
                    A−
                  </button>
                  <div className="flex-1 relative h-5 flex items-center">
                    <div className="absolute inset-x-0 h-1 rounded-full bg-zinc-800"/>
                    <div className="absolute left-0 h-1 rounded-full bg-zinc-500 pointer-events-none"
                      style={{ width: `${((fontSize - 80) / 70) * 100}%` }}/>
                    <input type="range" min={80} max={150} step={10} value={fontSize}
                      onChange={(e) => setFontSize(Number(e.target.value))}
                      className="relative w-full h-1 appearance-none cursor-pointer bg-transparent accent-white z-10"/>
                  </div>
                  <button onClick={() => setFontSize((s) => clamp(s + 10, 80, 150))}
                    disabled={fontSize >= 150} style={{ fontSize: 11 }}
                    className="flex-none w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800
                      flex items-center justify-center text-zinc-300 font-bold
                      hover:bg-zinc-800 hover:text-white disabled:opacity-25 focus:outline-none">
                    A+
                  </button>
                </div>
              </section>

              {/* ── LINE SPACING ── */}
              <section>
                <Label>Line Spacing — <span className="text-zinc-300 font-bold">{lineHeight}×</span></Label>
                <div className="flex gap-1">
                  {[1.2, 1.5, 1.8, 2.2].map((v) => (
                    <button key={v} onClick={() => setLineHeight(v)}
                      aria-pressed={lineHeight === v} style={{ fontSize: 11 }}
                      className={`flex-1 py-1.5 rounded-lg border focus:outline-none
                        ${lineHeight === v
                          ? "bg-white text-black border-white font-semibold"
                          : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"}`}>
                      {v}×
                    </button>
                  ))}
                </div>
              </section>

              {/* ── CONTRAST ── */}
              <section>
                <Label>Contrast</Label>
                <div className="grid grid-cols-3 gap-1.5">
                  {["low", "normal", "high"].map((opt) => (
                    <button key={opt} onClick={() => setContrast(opt)}
                      aria-pressed={contrast === opt} style={{ fontSize: 10 }}
                      className={`py-2 rounded-lg font-medium border focus:outline-none
                        ${contrast === opt
                          ? "bg-white text-black border-white"
                          : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-white"}`}>
                      <span style={{ fontSize: 14, display: "block", marginBottom: 2 }}
                        className={opt === "low" ? "opacity-35" : opt === "high" ? "font-black" : ""}>
                        Aa
                      </span>
                      {opt.charAt(0).toUpperCase() + opt.slice(1)}
                    </button>
                  ))}
                </div>
              </section>

              <Divider/>

              {/* ── READING AIDS ── */}
              <section className="space-y-3">
                <Label>Reading Aids</Label>
                <Toggle label="Dyslexia Font" desc="Lexend — easier letter recognition"
                  checked={dyslexia} onChange={setDyslexia}
                  icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{width:15,height:15}}><path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/></svg>}/>
                <Toggle label="Reading Ruler" desc="Line follows your cursor"
                  checked={readingRuler} onChange={setReadingRuler}
                  icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{width:15,height:15}}><path d="M3 12h18M3 6h18M3 18h18"/></svg>}/>
                <Toggle label="Highlight Headings" desc="Marks all section titles"
                  checked={hlHeadings} onChange={setHlHeadings}
                  icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{width:15,height:15}}><path d="M4 6h16M4 12h10M4 18h14"/></svg>}/>
                <Toggle label="Hide Images" desc="Focus on text only"
                  checked={hideImages} onChange={setHideImages}
                  icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{width:15,height:15}}><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="1" y1="1" x2="23" y2="23"/></svg>}/>
              </section>

              <Divider/>

              {/* ── FOCUS & ATTENTION ── */}
              <section className="space-y-3">
                <Label>Focus & Attention</Label>
                <Toggle label="Focus Mode" desc="Dims other text, highlights hovered"
                  checked={focusMode} onChange={setFocusMode}
                  icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{width:15,height:15}}><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></svg>}/>
                <Toggle label="Pause Animations" desc="Stops all motion on page"
                  checked={pauseAnim} onChange={setPauseAnim}
                  icon={<svg viewBox="0 0 24 24" fill="currentColor" style={{width:15,height:15}}><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>}/>
              </section>

              <Divider/>

              {/* ── TEXT TO SPEECH ── */}
              <section className="space-y-2.5">
                <Label>Text to Speech</Label>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-500 relative">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
                        style={{width:15,height:15}}>
                        <path d="M11 5L6 9H2v6h4l5 4V5z"/>
                        <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/>
                      </svg>
                      {ttsSpeaking && (
                        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-white animate-pulse"
                          style={{animationPlayState:"running"}}/>
                      )}
                    </span>
                    <div>
                      <p style={{ fontSize: 12, lineHeight: "normal" }}
                        className="font-medium text-zinc-200">
                        Read Aloud
                        {ttsSpeaking && (
                          <span style={{ fontSize: 10 }} className="ml-1.5 text-zinc-500"> speaking…</span>
                        )}
                      </p>
                      <p style={{ fontSize: 10, lineHeight: "normal" }} className="text-zinc-600">
                        Highlight text to hear it
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {ttsActive && ttsSpeaking && (
                      <button onClick={() => { window.speechSynthesis?.cancel(); setTtsSpeaking(false); }}
                        className="w-5 h-5 rounded bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white">
                        <svg viewBox="0 0 24 24" fill="currentColor" style={{width:10,height:10}}>
                          <rect x="4" y="4" width="16" height="16" rx="1"/>
                        </svg>
                      </button>
                    )}
                    <button role="switch" aria-checked={ttsActive}
                      onClick={() => setTtsActive((v) => !v)}
                      className={`flex-none w-9 h-5 rounded-full relative focus:outline-none
                        ${ttsActive ? "bg-white" : "bg-zinc-800 border border-zinc-700"}`}
                      style={{ transition: "background-color 0.2s" }}>
                      <span className={`absolute top-0.5 w-4 h-4 rounded-full shadow
                        ${ttsActive ? "left-[18px] bg-black" : "left-0.5 bg-zinc-600"}`}
                        style={{ transition: "left 0.2s" }}/>
                    </button>
                  </div>
                </div>
                {ttsActive && (
                  <div>
                    <p style={{ fontSize: 10 }} className="text-zinc-600 mb-1">
                      Speed — <span className="text-zinc-400">{ttsSpeed}×</span>
                    </p>
                    <div className="flex gap-1">
                      {[0.5, 0.75, 1, 1.25, 1.5, 2].map((s) => (
                        <button key={s} onClick={() => setTtsSpeed(s)}
                          aria-pressed={ttsSpeed === s} style={{ fontSize: 10 }}
                          className={`flex-1 py-1 rounded border focus:outline-none
                            ${ttsSpeed === s
                              ? "bg-white text-black border-white font-semibold"
                              : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-white"}`}>
                          {s}×
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              <Divider/>

              {/* ── DICTIONARY ── */}
              <section>
                <Label>Learning Tool</Label>
                <Toggle label="Dictionary Lookup" desc="Select any word for its definition"
                  checked={dictActive} onChange={setDictActive}
                  icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{width:15,height:15}}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>}/>
              </section>

              <Divider/>

              {/* ── SAVE + RESET ── */}
              <div className="flex gap-1.5">
                <button onClick={savePreferences} disabled={saving}
                  style={{ fontSize: 12 }}
                  className="flex-1 py-2 rounded-lg bg-white hover:bg-zinc-200 text-black
                    font-semibold disabled:opacity-60 focus:outline-none"
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#e4e4e7"}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#ffffff"}>
                  {saving ? (
                    <span className="flex items-center justify-center gap-1.5">
                      <svg style={{width:12,height:12,animationPlayState:"running"}}
                        className="animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"
                          strokeDasharray="30 60" strokeLinecap="round"/>
                      </svg>
                      Saving…
                    </span>
                  ) : "Save Preferences"}
                </button>
                <button onClick={handleReset} title="Reset all"
                  className="w-9 h-8 rounded-lg bg-zinc-900 border border-zinc-800
                    flex items-center justify-center text-zinc-600 hover:text-white
                    hover:border-zinc-600 focus:outline-none"
                  style={{ transition: "all 0.15s" }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                    style={{width:14,height:14}}>
                    <polyline points="1 4 1 10 7 10"/>
                    <path d="M3.51 15a9 9 0 1 0 .49-5.5"/>
                  </svg>
                </button>
              </div>

              <p className="text-center text-zinc-700" style={{ fontSize: 10 }}>
                <kbd className="px-1 rounded bg-zinc-900 border border-zinc-800 font-mono">Alt</kbd>
                {" + "}
                <kbd className="px-1 rounded bg-zinc-900 border border-zinc-800 font-mono">A</kbd>
                {" to toggle"}
              </p>

            </div>
          </div>
        )}

        {/* Toast */}
        {toastMsg && (
          <div role="status" aria-live="polite"
            className="fixed bottom-20 left-24 z-[9999] px-3 py-1.5 rounded-lg
              bg-zinc-900 border border-zinc-700 text-zinc-200 shadow-xl"
            style={{ fontSize: 12 }}>
            {toastMsg}
          </div>
        )}
      </div>
    </>
  );
};

export default AccessibilityToolbar;
