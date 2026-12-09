import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";

import styles from "../modules/DashboardLayout.module.css";

function DashboardLayout() {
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

        <main className={styles.content}>
          <Outlet />
        </main>

      </div>

    </div>
  );
}

export default DashboardLayout;