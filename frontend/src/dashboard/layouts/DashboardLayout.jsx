import { useState, useEffect, useRef, useContext } from "react";
import { Outlet, useLocation, Navigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthProvider";
import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";

import styles from "../modules/DashboardLayout.module.css";

function DashboardLayout() {
  const { user, IsAuthenticated } = useContext(AuthContext);
  const contentRef = useRef(null);
  const { pathname } = useLocation();
  useEffect(() => { contentRef.current?.scrollTo({ top: 0, behavior: "instant" }); }, [pathname]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => !window.matchMedia("(max-width: 768px)").matches);

  function toggleSidebar() {
    setIsSidebarOpen((prev) => !prev);
  }

   function closeSidebar() {
    setIsSidebarOpen(false);
  }

  // Prevent returning to protected dashboard pages after signing out.
  if (!IsAuthenticated) return <Navigate to="/login/" replace />;
  if (!["admin", "official"].includes(user?.role)) return <Navigate to="/" replace />;

  return (
    <div className={styles.dashboard}>

      <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

      <div className={styles.mainContainer}>

        <DashboardHeader
          onToggleSidebar={toggleSidebar}
        />

        <main ref={contentRef} className={styles.content}>
          <Outlet />
        </main>

      </div>

    </div>
  );
}

export default DashboardLayout;