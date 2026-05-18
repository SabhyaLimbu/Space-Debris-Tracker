import { useNavigate, useLocation, Link } from "react-router-dom";

export const Navbar = ({
  isLoggedIn,
  onLoginClick,
  onRegisterClick,
  onLogoutClick,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isHome   = location.pathname === "/";

  // Pages with their own navbar — hide global navbar
  const hideNavbar = [
    "/help",
    "/awareness",
    "/awareness/monitoring",
    "/awareness/debris",
    "/awareness/risk",
  ].includes(location.pathname);

  if (hideNavbar) return null;

  // On homepage — fully transparent, no background, no border, no logo box
  // On other pages — solid dark navbar
  const onHomepage = isHome;

  return (
    <nav style={{
      position:        "fixed",
      top:             0,
      left:            0,
      right:           0,
      zIndex:          1000,
      backgroundColor: onHomepage ? "transparent" : "rgba(0,0,0,0.82)",
      backdropFilter:  onHomepage ? "none"         : "blur(20px)",
      borderBottom:    onHomepage ? "none"         : "1px solid rgba(255,221,89,0.12)",
      fontFamily: "'Montserrat','Helvetica Neue',Arial,sans-serif",
      transition:      "all 0.3s ease",
    }}>
      <div style={{
        display:        "flex",
        alignItems:     "center",
        justifyContent: "space-between",
        padding:        onHomepage ? "20px 48px" : "14px 40px",
      }}>

        {/* Logo — hidden on homepage, visible on other pages */}
        {!onHomepage && (
          <div onClick={() => navigate("/")}
            style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "#ffdd59", boxShadow: "0 0 10px rgba(255,221,89,0.9)", flexShrink: 0 }} />
            <span style={{ color: "#ffdd59", fontWeight: 700, fontSize: 14, letterSpacing: "0.12em", whiteSpace: "nowrap" }}>
              SPACE DEBRIS TRACKER
            </span>
          </div>
        )}

        {/* On homepage — logo on left but minimal */}
        {onHomepage && (
          <div onClick={() => navigate("/")} style={{ cursor: "pointer" }}>
            <span style={{
              color:          "#ffffff",
              fontWeight:     600,
              fontSize:       11,
              letterSpacing:  "0.2em",
              fontFamily:     "'Orbitron',sans-serif",
              opacity:        0.6,
              whiteSpace:     "nowrap",
              transition:     "opacity 0.2s",
            }}
            onMouseEnter={e => e.target.style.opacity = "1"}
            onMouseLeave={e => e.target.style.opacity = "0.6"}>
              SPACE DEBRIS TRACKER
            </span>
          </div>
        )}

        {/* Right side links */}
        <div style={{ display: "flex", alignItems: "center", gap: onHomepage ? 40 : 32 }}>

          {/* HOME link — only on non-home pages */}
          {!onHomepage && (
            <NavLink onClick={() => navigate("/")} transparent={onHomepage}>Home</NavLink>
          )}

          {/* Awareness */}
          <NavLink onClick={() => navigate("/awareness")} transparent={onHomepage}>
            {onHomepage ? "AWARENESS" : "Awareness"}
          </NavLink>

          {/* Help */}
          <NavLink onClick={() => navigate("/help")} transparent={onHomepage}>
            {onHomepage ? "HELP" : "Help"}
          </NavLink>

          {isLoggedIn ? (
            <>
              {/* Tracker — only on homepage when logged in */}
              {onHomepage && (
                <NavLink onClick={() => navigate("/tracking")} transparent={onHomepage}>
                  TRACKER
                </NavLink>
              )}

              <Link to="/profile"
                style={{
                  color:          onHomepage ? "rgba(255,255,255,0.75)" : "#6b7280",
                  fontSize:       onHomepage ? 11 : 12,
                  letterSpacing:  onHomepage ? "0.15em" : "0.08em",
                  fontWeight:     onHomepage ? 600 : 500,
                  textDecoration: "none",
                  transition:     "color 0.2s",
                  cursor:         "pointer",
                  fontFamily:     onHomepage ? "'Orbitron',sans-serif" : "inherit",
                }}
                onMouseEnter={e => e.target.style.color = onHomepage ? "#fff" : "#ffdd59"}
                onMouseLeave={e => e.target.style.color = onHomepage ? "rgba(255,255,255,0.75)" : "#6b7280"}>
                {onHomepage ? "PROFILE" : "My Profile"}
              </Link>

              <NavLink onClick={onLogoutClick} transparent={onHomepage}>
                {onHomepage ? "LOGOUT" : "Logout"}
              </NavLink>
            </>
          ) : (
            <>
              <NavLink onClick={onLoginClick} transparent={onHomepage}>
                {onHomepage ? "LOGIN" : "Login"}
              </NavLink>

              {/* Register button */}
             {/* Register — plain text link */}
            <NavLink onClick={onRegisterClick} transparent={onHomepage}>
              {onHomepage ? "REGISTER" : "Register"}
            </NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

/* Nav link component */
function NavLink({ children, onClick, transparent = false }) {
  return (
    <span onClick={onClick}
      style={{
        color:         transparent ? "rgba(255,255,255,0.75)" : "#6b7280",
        fontSize:      transparent ? 11 : 12,
        letterSpacing: transparent ? "0.15em" : "0.08em",
        fontWeight:    transparent ? 600 : 500,
        cursor:        "pointer",
        transition:    "color 0.2s",
        userSelect:    "none",
        whiteSpace:    "nowrap",
       fontFamily: "'Montserrat','Helvetica Neue',Arial,sans-serif",
      }}
      onMouseEnter={e => e.target.style.color = "#ffffff"}
      onMouseLeave={e => e.target.style.color = transparent ? "rgba(255,255,255,0.75)" : "#6b7280"}>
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