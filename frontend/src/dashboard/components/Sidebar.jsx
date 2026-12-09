import { useContext, useEffect } from "react";
import { NavLink, Link } from "react-router-dom";

import {
  Landmark,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  X,
} from "lucide-react";

import {AuthContext} from "../../context/AuthProvider.jsx";
import navigation from "../config/navigation";

import styles from "../modules/Sidebar.module.css";

function Sidebar({ isOpen, onClose }) {
  const { user } = useContext(AuthContext);

  const role = user?.role;

  const roleLabel =
    role === "admin"
      ? "Administration Panel"
      : "Official Panel";

  // Close sidebar after navigation on mobile
  function handleNavigation() {
    if (window.innerWidth <= 768) {
      onClose?.();
    }
  }

  // Close mobile sidebar using Escape key
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && window.innerWidth <= 768) {
        onClose?.();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <>
      {/* Mobile backdrop */}

      {isOpen && (
        <button
          type="button"
          className={styles.backdrop}
          onClick={onClose}
          aria-label="Close sidebar"
        />
      )}

      <aside
        id="dashboard-sidebar"
        className={`${styles.sidebar} ${
          !isOpen ? styles.collapsed : ""
        }`}
        inert={!isOpen ? true : undefined}
      >
        <div className={styles.sidebarInner}>

          {/* Brand section */}

          <div className={styles.brandSection}>

            <Link
              to="/dashboard"
              className={styles.brand}
              onClick={handleNavigation}
            >
              <div className={styles.logo}>
                <Landmark size={26} strokeWidth={1.8} />
              </div>

              <div className={styles.brandText}>
                <h2>GramMitra</h2>
                <span>{roleLabel}</span>
              </div>
            </Link>

            <button
              type="button"
              className={styles.closeButton}
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <X size={21} />
            </button>

          </div>

          {/* Role information */}

          <div className={styles.workspace}>

            <div className={styles.workspaceIcon}>
              <ShieldCheck size={19} />
            </div>

            <div className={styles.workspaceInfo}>
              <span>Workspace</span>
              <strong>
                {role === "admin" ? "Administrator" : "Official"}
              </strong>
            </div>

          </div>

          {/* Navigation */}

          <nav
            className={styles.navigation}
            aria-label="Dashboard navigation"
          >

            {navigation.map((group) => {

              const allowedItems = group.items.filter((item) =>
                item.roles.includes(role)
              );

              // Hide empty navigation groups
              if (allowedItems.length === 0) {
                return null;
              }

              return (
                <div
                  className={styles.navigationGroup}
                  key={group.title}
                >

                  <h3 className={styles.groupTitle}>
                    {group.title}
                  </h3>

                  <div className={styles.navigationItems}>

                    {allowedItems.map((item) => {

                      const Icon = item.icon;

                      return (
                        <NavLink
                          key={item.path}
                          to={item.path}
                          end={item.path === "/dashboard"}
                          onClick={handleNavigation}
                          className={({ isActive }) =>
                            `${styles.navLink} ${
                              isActive ? styles.activeLink : ""
                            }`
                          }
                        >

                          <Icon
                            size={19}
                            strokeWidth={1.8}
                            className={styles.navIcon}
                          />

                          <span className={styles.navLabel}>
                            {item.label}
                          </span>

                          <ChevronRight
                            size={15}
                            className={styles.linkArrow}
                          />

                        </NavLink>
                      );
                    })}

                  </div>

                </div>
              );
            })}

          </nav>

          {/* Sidebar footer */}

          <div className={styles.sidebarFooter}>

            <Link
              to="/"
              className={styles.websiteLink}
              onClick={handleNavigation}
            >
              <ExternalLink size={18} />

              <span>View Public Website</span>

              <ChevronRight size={15} />
            </Link>

            <div className={styles.footerInformation}>

              <div className={styles.statusIndicator} />

              <div>
                <p>GramMitra Dashboard</p>
                <span>Version 1.0</span>
              </div>

            </div>

          </div>

        </div>
      </aside>
    </>
  );
}

export default Sidebar;