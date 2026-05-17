import { useNavigate, useLocation, Link } from "react-router-dom";

export const Navbar = ({
  isLoggedIn,
  onLoginClick,
  onRegisterClick,
  onLogoutClick,
}) => {
  const navigate  = useNavigate();
  const location  = useLocation();
  const isHome    = location.pathname === "/";
  const isTracker = location.pathname === "/tracking";

  // Pages that have their own navbar — hide global navbar on these
  const hideNavbar = [
    "/help",
    "/awareness",
    "/awareness/monitoring",
    "/awareness/debris",
    "/awareness/risk",
  ].includes(location.pathname);

  if (hideNavbar) return null;

  return (
    <nav style={{
      position:        "fixed",
      top:             0,
      left:            0,
      right:           0,
      zIndex:          1000,
      backgroundColor: "rgba(0,0,0,0.82)",
      backdropFilter:  "blur(20px)",
      borderBottom:    "1px solid rgba(255,221,89,0.15)",
      fontFamily:      "'Inter', 'Helvetica Neue', Arial, sans-serif",
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 40px" }}>

        {/* Logo */}
        <div onClick={() => navigate("/")}
          style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "#ffdd59", boxShadow: "0 0 10px rgba(255,221,89,0.9)", flexShrink: 0 }} />
          <span style={{ color: "#ffdd59", fontWeight: 700, fontSize: 14, letterSpacing: "0.12em", whiteSpace: "nowrap" }}>
            SPACE DEBRIS TRACKER
          </span>
        </div>

        {/* Right side links */}
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>

          {isLoggedIn && isHome && (
            <NavLink onClick={() => navigate("/tracking")}>Tracker</NavLink>
          )}
          {isLoggedIn && isTracker && (
            <NavLink onClick={() => navigate("/")}>Home</NavLink>
          )}

          <NavLink onClick={() => navigate("/awareness")}>Awareness</NavLink>

          {/* Help link */}
          <NavLink onClick={() => navigate("/help")}>Help</NavLink>

          {isLoggedIn ? (
            <>
              <Link to="/profile"
                style={{ color: "#6b7280", fontSize: 12, letterSpacing: "0.08em", fontWeight: 500, textDecoration: "none", transition: "color 0.2s", cursor: "pointer" }}
                onMouseEnter={e => e.target.style.color = "#ffdd59"}
                onMouseLeave={e => e.target.style.color = "#6b7280"}>
                My Profile
              </Link>
              <NavLink onClick={onLogoutClick}>Logout</NavLink>
            </>
          ) : (
            <>
              <NavLink onClick={onLoginClick}>Login</NavLink>
              <span onClick={onRegisterClick}
                style={{
                  color:           "#000",
                  backgroundColor: "#ffdd59",
                  padding:         "8px 20px",
                  borderRadius:    4,
                  fontSize:        12,
                  fontWeight:      700,
                  letterSpacing:   "0.1em",
                  cursor:          "pointer",
                  boxShadow:       "0 0 20px rgba(255,221,89,0.35)",
                  transition:      "all 0.2s",
                  userSelect:      "none",
                  whiteSpace:      "nowrap",
                }}
                onMouseEnter={e => { e.target.style.boxShadow = "0 0 32px rgba(255,221,89,0.6)"; e.target.style.transform = "translateY(-1px)"; }}
                onMouseLeave={e => { e.target.style.boxShadow = "0 0 20px rgba(255,221,89,0.35)"; e.target.style.transform = "translateY(0)"; }}>
                Register
              </span>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

function NavLink({ children, onClick }) {
  return (
    <span onClick={onClick}
      style={{ color: "#6b7280", fontSize: 12, letterSpacing: "0.08em", fontWeight: 500, cursor: "pointer", transition: "color 0.2s", userSelect: "none", whiteSpace: "nowrap" }}
      onMouseEnter={e => e.target.style.color = "#ffdd59"}
      onMouseLeave={e => e.target.style.color = "#6b7280"}>
      {children}
    </span>
  );
}

export const navButtonStyle = {
  backgroundColor: "#ffdd59",
  color:           "#000",
  border:          "none",
  padding:         "8px 16px",
  borderRadius:    4,
  cursor:          "pointer",
  fontWeight:      "bold",
  whiteSpace:      "nowrap",
};