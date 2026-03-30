import { useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const { username, logoutUser } = useUser();

  const displayName = username
    ? username.replace(/[^a-zA-Z]/g, "").toUpperCase()
    : "";

  // const handleLogout = () => {
  //   logoutUser();
  //   localStorage.clear();
  //   navigate("/login");
  // };
  const handleLogout = () => {
  logoutUser();

  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
  localStorage.removeItem("username");

  navigate("/login", { replace: true });
};


  return (
    <nav className="navbar">
      {/* LEFT */}
      <div className="navbar-left">
        <h2 className="app-name">
          <span className="app-icon">📊</span>
          PROJECT MANAGEMENT SYSTEM
        </h2>
      </div>

      {/* RIGHT */}
      <div className="navbar-right">
        {displayName && (
          <div className="welcome-user">
            <span className="welcome-emoji">👤</span>
            <span className="welcome-text">Welcome,</span>
            <span className="user-name">{displayName}</span>
          </div>
        )}

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
