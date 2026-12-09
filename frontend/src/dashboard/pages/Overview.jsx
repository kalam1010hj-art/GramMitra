import { Link } from "react-router-dom";
import {
  MessageSquare,
  Clock3,
  CheckCircle2,
  LoaderCircle,
  Users,
  ShieldCheck,
  FileText,
  Megaphone,
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  AlertTriangle,
  Plus,
  Droplets,
  Zap,
  Construction,
  LayoutGrid,
  TrendingUp,
  CircleAlert,
  UserCheck,
} from "lucide-react";

import styles from "../modules/Overview.module.css";

const grievanceStats = [
  {
    label: "Total Grievances",
    value: 120,
    icon: MessageSquare,
    color: "blue",
    description: "All registered grievances",
  },
  {
    label: "Pending",
    value: 35,
    icon: Clock3,
    color: "orange",
    description: "Awaiting action",
  },
  {
    label: "In Progress",
    value: 25,
    icon: LoaderCircle,
    color: "purple",
    description: "Currently being addressed",
  },
  {
    label: "Resolved",
    value: 60,
    icon: CheckCircle2,
    color: "green",
    description: "Successfully resolved",
  },
];

const villageStats = [
  {
    label: "Registered Residents",
    value: 850,
    icon: Users,
  },
  {
    label: "Active Officials",
    value: 12,
    icon: ShieldCheck,
  },
  {
    label: "Active Schemes",
    value: 18,
    icon: FileText,
  },
  {
    label: "Published Notices",
    value: 24,
    icon: Megaphone,
  },
];

const categories = [
  {
    label: "Water Supply",
    count: 40,
    icon: Droplets,
    color: "#3b82f6",
  },
  {
    label: "Electricity",
    count: 30,
    icon: Zap,
    color: "#f59e0b",
  },
  {
    label: "Roads & Infrastructure",
    count: 25,
    icon: Construction,
    color: "#8b5cf6",
  },
  {
    label: "Other Issues",
    count: 25,
    icon: LayoutGrid,
    color: "#10b981",
  },
];

const quickActions = [
  {
    label: "Manage Grievances",
    description: "Review and resolve complaints",
    icon: MessageSquare,
    path: "/dashboard/grievances",
  },
  {
    label: "Publish Notice",
    description: "Inform village residents",
    icon: Megaphone,
    path: "/dashboard/notices/create",
  },
  {
    label: "Add Scheme",
    description: "Publish government schemes",
    icon: Plus,
    path: "/dashboard/schemes/create",
  },
  {
    label: "Manage Officials",
    description: "Manage panchayat members",
    icon: UserCheck,
    path: "/dashboard/officials",
  },
];

const recentGrievances = [
  {
    id: 1,
    reference_id: "GRV-A8F29B31C7",
    title: "Water supply disruption",
    category: "Water",
    priority: "HIGH",
    status: "PENDING",
    date: "06 Dec 2026",
  },
  {
    id: 2,
    reference_id: "GRV-72D9E4A1B6",
    title: "Street light not working",
    category: "Street Light",
    priority: "MEDIUM",
    status: "IN_PROGRESS",
    date: "05 Dec 2026",
  },
  {
    id: 3,
    reference_id: "GRV-C81F320D5A",
    title: "Damaged village road",
    category: "Road",
    priority: "HIGH",
    status: "PENDING",
    date: "04 Dec 2026",
  },
  {
    id: 4,
    reference_id: "GRV-9B4E7F20D3",
    title: "Blocked drainage system",
    category: "Drainage",
    priority: "URGENT",
    status: "IN_PROGRESS",
    date: "03 Dec 2026",
  },
  {
    id: 5,
    reference_id: "GRV-3D6A82C9F",
    title: "Garbage collection issue",
    category: "Sanitation",
    priority: "LOW",
    status: "RESOLVED",
    date: "02 Dec 2026",
  },
];

function Overview() {
  const totalGrievances = 120;
  const resolvedGrievances = 60;

  const resolutionRate = Math.round(
    (resolvedGrievances / totalGrievances) * 100
  );

  const currentDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className={styles.overview}>

      {/* Welcome Section */}

      <section className={styles.welcome}>
        <div className={styles.welcomeContent}>
          <div className={styles.welcomeBadge}>
            <span className={styles.liveDot}></span>
            Panchayat Management Dashboard
          </div>

          <h1>Welcome back, Admin!</h1>

          <p>
            Monitor village services, manage grievances and stay
            updated with your community.
          </p>
        </div>

        <div className={styles.date}>
          <CalendarDays size={18} />
          <span>{currentDate}</span>
        </div>
      </section>

      {/* Grievance Statistics */}

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Grievance Overview</h2>
            <p>Track the current status of community grievances.</p>
          </div>

          <Link
            to="/dashboard/grievances"
            className={styles.textLink}
          >
            View grievances
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className={styles.statsGrid}>
          {grievanceStats.map((stat) => {
            const Icon = stat.icon;

            return (
              <article
                className={styles.statCard}
                key={stat.label}
              >
                <div className={styles.statTop}>
                  <div
                    className={`${styles.statIcon} ${
                      styles[stat.color]
                    }`}
                  >
                    <Icon size={23} />
                  </div>

                  <ArrowUpRight
                    size={18}
                    className={styles.statArrow}
                  />
                </div>

                <p className={styles.statLabel}>
                  {stat.label}
                </p>

                <h3 className={styles.statValue}>
                  {stat.value.toLocaleString("en-IN")}
                </h3>

                <span className={styles.statDescription}>
                  {stat.description}
                </span>
              </article>
            );
          })}
        </div>
      </section>

      {/* Village Statistics */}

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Village at a Glance</h2>
            <p>Overview of residents and public services.</p>
          </div>
        </div>

        <div className={styles.villageGrid}>
          {villageStats.map((stat) => {
            const Icon = stat.icon;

            return (
              <article
                key={stat.label}
                className={styles.villageCard}
              >
                <div className={styles.villageIcon}>
                  <Icon size={22} />
                </div>

                <div>
                  <p>{stat.label}</p>
                  <h3>{stat.value.toLocaleString("en-IN")}</h3>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Analytics Section */}

      <section className={styles.analyticsGrid}>

        {/* Categories */}

        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Grievances by Category</h2>
              <p>Distribution of reported village issues.</p>
            </div>

            <div className={styles.panelIcon}>
              <LayoutGrid size={20} />
            </div>
          </div>

          <div className={styles.categoryList}>
            {categories.map((category) => {
              const Icon = category.icon;

              const percentage = Math.round(
                (category.count / totalGrievances) * 100
              );

              return (
                <div
                  className={styles.categoryItem}
                  key={category.label}
                >
                  <div className={styles.categoryHeader}>
                    <div className={styles.categoryName}>
                      <Icon
                        size={17}
                        style={{ color: category.color }}
                      />
                      <span>{category.label}</span>
                    </div>

                    <span className={styles.categoryCount}>
                      {category.count}
                    </span>
                  </div>

                  <div className={styles.progressTrack}>
                    <div
                      className={styles.progressFill}
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: category.color,
                      }}
                    />
                  </div>

                  <span className={styles.percentage}>
                    {percentage}% of total grievances
                  </span>
                </div>
              );
            })}
          </div>
        </article>

        {/* Resolution Progress */}

        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Resolution Performance</h2>
              <p>Overall grievance resolution progress.</p>
            </div>

            <div className={styles.panelIcon}>
              <TrendingUp size={20} />
            </div>
          </div>

          <div className={styles.resolutionContent}>
            <div
              className={styles.progressCircle}
              style={{
                "--progress": `${resolutionRate}%`,
              }}
            >
              <div className={styles.circleInner}>
                <CheckCircle2 size={24} />
                <strong>{resolutionRate}%</strong>
                <span>Resolved</span>
              </div>
            </div>

            <div className={styles.resolutionLegend}>
              <div>
                <span className={styles.greenDot}></span>
                <span>Resolved</span>
                <strong>{resolvedGrievances}</strong>
              </div>

              <div>
                <span className={styles.grayDot}></span>
                <span>Unresolved</span>
                <strong>
                  {totalGrievances - resolvedGrievances}
                </strong>
              </div>
            </div>

            <p className={styles.resolutionMessage}>
              {resolvedGrievances} out of {totalGrievances} reported
              grievances have been successfully resolved.
            </p>
          </div>
        </article>
      </section>

      {/* Requires Attention */}

      <section className={styles.attentionPanel}>
        <div className={styles.attentionHeader}>
          <div className={styles.attentionIcon}>
            <AlertTriangle size={23} />
          </div>

          <div>
            <h2>Requires Attention</h2>
            <p>Issues that need administrative action.</p>
          </div>
        </div>

        <div className={styles.attentionGrid}>
          <Link
            to="/dashboard/grievances?priority=URGENT"
            className={styles.attentionItem}
          >
            <CircleAlert size={21} />

            <div>
              <strong>5 Urgent Grievances</strong>
              <span>Require immediate attention</span>
            </div>

            <ArrowRight size={17} />
          </Link>

          <Link
            to="/dashboard/grievances?assigned=false"
            className={styles.attentionItem}
          >
            <Users size={21} />

            <div>
              <strong>8 Unassigned Grievances</strong>
              <span>Waiting for official assignment</span>
            </div>

            <ArrowRight size={17} />
          </Link>

          <Link
            to="/dashboard/schemes"
            className={styles.attentionItem}
          >
            <Clock3 size={21} />

            <div>
              <strong>3 Expiring Schemes</strong>
              <span>Approaching their deadline</span>
            </div>

            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* Quick Actions */}

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Quick Actions</h2>
            <p>Access frequently used management features.</p>
          </div>
        </div>

        <div className={styles.actionsGrid}>
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                to={action.path}
                className={styles.actionCard}
                key={action.label}
              >
                <div className={styles.actionTop}>
                  <div className={styles.actionIcon}>
                    <Icon size={23} />
                  </div>

                  <ArrowUpRight size={18} />
                </div>

                <h3>{action.label}</h3>
                <p>{action.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Grievances */}

      <section className={styles.tablePanel}>
        <div className={styles.tableHeader}>
          <div>
            <h2>Recent Grievances</h2>
            <p>Latest complaints submitted by village residents.</p>
          </div>

          <Link
            to="/dashboard/grievances"
            className={styles.textLink}
          >
            View all
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Reference ID</th>
                <th>Grievance</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {recentGrievances.map((grievance) => (
                <tr key={grievance.id}>
                  <td className={styles.referenceId}>
                    {grievance.reference_id}
                  </td>

                  <td className={styles.grievanceTitle}>
                    {grievance.title}
                  </td>

                  <td>{grievance.category}</td>

                  <td>
                    <span
                      className={`${styles.badge} ${
                        styles[grievance.priority.toLowerCase()]
                      }`}
                    >
                      {grievance.priority}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`${styles.badge} ${
                        styles[grievance.status.toLowerCase()]
                      }`}
                    >
                      {grievance.status.replaceAll("_", " ")}
                    </span>
                  </td>

                  <td>{grievance.date}</td>

                  <td>
                    <Link
                      to={`/dashboard/grievances/${grievance.id}`}
                      className={styles.viewButton}
                    >
                      View
                      <ArrowUpRight size={14} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <footer className={styles.footer}>
        <ShieldCheck size={16} />
        GramMitra — Empowering transparent village administration.
      </footer>
    </div>
  );
}

export default Overview;