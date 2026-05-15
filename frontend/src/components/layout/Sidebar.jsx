import { Link, useLocation, useNavigate } from "react-router-dom";
import "./sidebar.css";

export default function Sidebar() {

  const location = useLocation();
  const navigate = useNavigate();

  // Safe user parsing
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  const menuItems = [
    { name: "Home", path: "/", icon: "fas fa-home" },
    { name: "Dashboard", path: "/dashboard", icon: "fas fa-chart-line" },
    { name: "Diagnose", path: "/diagnose", icon: "fas fa-stethoscope" },
    { name: "Prevention", path: "/prevention", icon: "fas fa-shield-alt" },
    { name: "Assistant", path: "/assistant", icon: "fas fa-robot" }
  ];

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <aside className="sidebar">

      {/* LOGO */}
      <div className="logo-container">
        <h2 className="logo">OP-Scan</h2>
      </div>

      {/* USER INFO */}
      {user && (
        <div className="sidebar-user">

          <div className="avatar">
            {user.name?.charAt(0).toUpperCase()}
          </div>

          <div className="user-info">
            <span className="username">{user.name}</span>
            <small className="status">Logged In</small>
          </div>

        </div>
      )}

      {/* NAVIGATION */}
      <nav className="sidebar-nav">

        {menuItems.map((item) => {

          const isActive =
            location.pathname === item.path ||
            location.pathname.startsWith(item.path + "/");

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${isActive ? "active" : ""}`}
            >
              <i className={item.icon}></i>
              <span>{item.name}</span>
            </Link>
          );
        })}

      </nav>

      {/* FOOTER */}
      <div className="sidebar-footer">

        {user ? (
          <button className="logout-btn" onClick={logout}>
            <i className="fas fa-sign-out-alt"></i>
            Logout
          </button>
        ) : (
          <button
            className="login-btn"
            onClick={() => navigate("/login")}
          >
            <i className="fas fa-sign-in-alt"></i>
            Login
          </button>
        )}

      </div>

    </aside>
  );
}