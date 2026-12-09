import { useState, useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";

import styles from "../modules/DashboardLayout.module.css";

function DashboardLayout() {
  const contentRef = useRef(null);
  const { pathname } = useLocation();
  useEffect(() => { contentRef.current?.scrollTo({ top: 0, behavior: "instant" }); }, [pathname]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  function toggleSidebar() {
    setIsSidebarOpen((prev) => !prev);
  }

   function closeSidebar() {
    setIsSidebarOpen(false);
  }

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