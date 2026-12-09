import { useContext, useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  Menu,
  Bell,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  UserRound,
  Settings,
  LogOut,
  ShieldCheck,
  LayoutDashboard,
  CheckCircle2,
} from "lucide-react";

import {AuthContext} from "../../context/AuthProvider.jsx";
import styles from "../modules/DashboardHeader.module.css";

const pageTitles = {
  "/dashboard": "Overview",
  "/dashboard/grievances": "Grievances",
  "/dashboard/assigned-grievances": "Assigned Grievances",
  "/dashboard/residents": "Residents",
  "/dashboard/officials": "Officials",
  "/dashboard/schemes": "Government Schemes",
  "/dashboard/notices": "Notices",
  "/dashboard/utilities": "Utilities",
  "/dashboard/profile": "My Profile",
  "/dashboard/settings": "Settings",
  "/dashboard/analytics": "Reports & Analytics",
  "/dashboard/performance": "My Performance",
};

function DashboardHeader({ onToggleSidebar }) {
  const { user, LogoutUser } = useContext(AuthContext);

  const location = useLocation();
  const navigate = useNavigate();

  const [activeDropdown, setActiveDropdown] = useState(null);

  const actionsRef = useRef(null);

  const pageTitle = pageTitles[location.pathname] || "Dashboard";

  const fullName = user?.full_name || "User";

  const role =
    user?.role === "admin" ? "Administrator" : "Official";

  const initials = fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name[0])
    .join("")
    .toUpperCase();

  function toggleDropdown(name) {
    setActiveDropdown((prev) => (prev === name ? null : name));
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        actionsRef.current &&
        !actionsRef.current.contains(event.target)
      ) {
        setActiveDropdown(null);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setActiveDropdown(null);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // AuthProvider exposes a synchronous LogoutUser function, not logout().
  function handleLogout() {
    setActiveDropdown(null);
    LogoutUser();
    navigate("/login", { replace: true });
  }

  return (
    <header className={styles.header}>

      {/* Left section */}

      <div className={styles.leftSection}>

        <button
          type="button"
          className={styles.menuButton}
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
        >
          <Menu size={23} />
        </button>

        <div className={styles.divider} />

        <div className={styles.pageInformation}>

          <div className={styles.breadcrumb}>
            <LayoutDashboard size={13} />

            <span>Dashboard</span>

            <ChevronRight size={13} />

            <span className={styles.currentPage}>
              {pageTitle}
            </span>
          </div>

          <h1 className={styles.pageTitle}>
            {pageTitle}
          </h1>

        </div>

      </div>

      {/* Right section */}

      <div className={styles.rightSection} ref={actionsRef}>

        <Link to="/" className={styles.websiteLink}>
          <ExternalLink size={16} />
          <span>View Website</span>
        </Link>

        {/* Notifications */}

        <div className={styles.dropdownContainer}>

          <button
            type="button"
            className={`${styles.iconButton} ${
              activeDropdown === "notifications"
                ? styles.activeButton
                : ""
            }`}
            onClick={() => toggleDropdown("notifications")}
            aria-label="Notifications"
            aria-expanded={activeDropdown === "notifications"}
          >
            <Bell size={21} />
          </button>

          {activeDropdown === "notifications" && (
            <div className={styles.notificationDropdown}>

              <div className={styles.dropdownHeader}>
                <h3>Notifications</h3>
                <span>You're up to date</span>
              </div>

              <div className={styles.emptyNotifications}>

                <div className={styles.notificationIcon}>
                  <CheckCircle2 size={27} />
                </div>

                <h4>All caught up!</h4>
                <p>No new notifications to display.</p>

              </div>

            </div>
          )}

        </div>

        <div className={styles.divider} />

        {/* User profile */}

        <div className={styles.dropdownContainer}>

          <button
            type="button"
            className={`${styles.profileButton} ${
              activeDropdown === "profile"
                ? styles.activeButton
                : ""
            }`}
            onClick={() => toggleDropdown("profile")}
            aria-label="User profile"
            aria-expanded={activeDropdown === "profile"}
          >

            <div className={styles.avatar}>

              {user?.profile_image ? (
                <img
                  src={user.profile_image}
                  alt={fullName}
                />
              ) : (
                <span>{initials}</span>
              )}

              <span className={styles.onlineIndicator} />

            </div>

            <div className={styles.profileInformation}>
              <span className={styles.userName}>
                {fullName}
              </span>

              <span className={styles.userRole}>
                {role}
              </span>
            </div>

            <ChevronDown
              size={16}
              className={`${styles.chevron} ${
                activeDropdown === "profile"
                  ? styles.rotateChevron
                  : ""
              }`}
            />

          </button>

          {activeDropdown === "profile" && (
            <div className={styles.profileDropdown}>

              <div className={styles.profileDropdownHeader}>

                <h4>{fullName}</h4>

                <p>{user?.email || user?.phone}</p>

                <span className={styles.roleBadge}>
                  <ShieldCheck size={13} />
                  {role}
                </span>

              </div>

              <div className={styles.dropdownLinks}>

                <Link
                  to="/profile"
                  className={styles.dropdownLink}
                  onClick={() => setActiveDropdown(null)}
                >
                  <UserRound size={17} />
                  My Profile
                </Link>

                <Link
                  to="/profile/change-password"
                  className={styles.dropdownLink}
                  onClick={() => setActiveDropdown(null)}
                >
                  <Settings size={17} />
                  Change Password
                </Link>

                <Link
                  to="/"
                  className={styles.dropdownLink}
                  onClick={() => setActiveDropdown(null)}
                >
                  <ExternalLink size={17} />
                  View Website
                </Link>

              </div>

              <div className={styles.logoutSection}>

                <button
                  type="button"
                  className={styles.logoutButton}
                  onClick={handleLogout}
                >
                  <LogOut size={17} />
                  Sign Out
                </button>

              </div>

            </div>
          )}

        </div>

      </div>

    </header>
  );
}

export default DashboardHeader;