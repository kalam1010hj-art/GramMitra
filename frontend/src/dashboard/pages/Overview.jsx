import { useContext, useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { MessageSquare, Clock3, CheckCircle2, LoaderCircle, Users, ShieldCheck, FileText, Megaphone, ArrowUpRight, ArrowRight, CalendarDays, AlertTriangle, Droplets, LayoutGrid, TrendingUp, CircleAlert, UserCheck, XCircle } from "lucide-react";
import { AuthContext } from "../../context/AuthProvider";
import getOverview from "../services/overview";
import styles from "../modules/Overview.module.css";
import shared from "../modules/ManageResidents.module.css";

const actions = [
  ["Manage grievances", "/dashboard/grievances", MessageSquare],
  ["Manage notices", "/dashboard/notices", Megaphone],
  ["Manage schemes", "/dashboard/schemes", FileText],
  ["Manage residents", "/dashboard/residents", Users],
  ["Manage officials", "/dashboard/officials", UserCheck],
  ["Manage utilities", "/dashboard/utilities", Droplets],
];

// Route guard keeps residents out; the API also validates access independently.
export default function Overview() {
  const { user, IsAuthenticated } = useContext(AuthContext);
  if (!IsAuthenticated) return <Navigate to="/login/" replace />;
  if (!["admin", "official"].includes(user?.role)) return <Navigate to="/" replace />;
  return <OverviewContent user={user} />;
}

function OverviewContent({ user }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, refresh] = useState(0);
  const admin = user.role === "admin";
  const grievancePath = admin ? "/dashboard/grievances" : "/dashboard/assigned-grievances";

  // Refresh real database data on entry and on demand; ignore obsolete responses.
  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    getOverview().then(({ data }) => { if (current) setData(data); })
      .catch(err => { if (current) setError(err.response?.data?.detail || "Unable to load dashboard statistics."); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [revision, user.id, user.role]);

  const g = data?.grievances;
  const percentage = count => g?.total ? Math.round(count / g.total * 100) : 0;
  const grievanceStats = [
    ["Total grievances", g?.total, MessageSquare, "blue"],
    ["Pending", g?.pending, Clock3, "orange"],
    ["In progress", g?.in_progress, LoaderCircle, "purple"],
    ["Resolved", g?.resolved, CheckCircle2, "green"],
    ["Rejected", g?.rejected, XCircle, "orange"],
  ];
  const villageStats = [
    ["Registered residents", data?.village?.residents, Users],
    ["Active officials", data?.village?.officials, ShieldCheck],
    ["Published schemes", data?.village?.schemes, FileText],
    ["Published notices", data?.village?.notices, Megaphone],
    ["Active utilities", data?.village?.utilities, Droplets],
  ];

  return <div className={styles.overview}>
    <section className={styles.welcome}>
      <div className={styles.welcomeContent}><div className={styles.welcomeBadge}>Panchayat Management Dashboard</div><h1>Welcome back, {user.full_name || (admin ? "Admin" : "Official")}!</h1><p>{admin ? "Monitor village services and community grievances." : "Track your assigned grievances and resolution progress."}</p></div>
      <div className={styles.date}><CalendarDays size={18} />{new Date().toLocaleDateString("en-IN", { dateStyle: "full", timeZone: "Asia/Kolkata" })}</div>
    </section>
    <div className={styles.refreshRow}><button type="button" onClick={() => refresh(v => v + 1)} disabled={loading}>{loading ? "Loading…" : "Refresh overview"}</button></div>
    {error && <div role="alert" className={shared.error}>{error}</div>}
    {loading && !data && <p role="status">Loading dashboard statistics…</p>}
    {data && !error && <>
      <section className={styles.section}><div className={styles.sectionHeader}><div><h2>Grievance Overview</h2><p>{admin ? "All registered grievances" : "Grievances assigned to you"}</p></div><Link className={styles.textLink} to={grievancePath}>View grievances <ArrowRight size={16}/></Link></div>
        <div className={styles.statsGrid}>{grievanceStats.map(([label,value,Icon,color]) => <article className={styles.statCard} key={label}><div className={styles.statIcon + " " + styles[color]}><Icon size={23}/></div><p className={styles.statLabel}>{label}</p><h3 className={styles.statValue}>{value.toLocaleString("en-IN")}</h3></article>)}</div>
      </section>
      {admin && <section className={styles.section}><h2>Village at a Glance</h2><div className={styles.villageGrid}>{villageStats.map(([label,value,Icon]) => <article className={styles.villageCard} key={label}><div className={styles.villageIcon}><Icon size={22}/></div><div><p>{label}</p><h3>{value.toLocaleString("en-IN")}</h3></div></article>)}</div></section>}
      <section className={styles.analyticsGrid}>
        <article className={styles.panel}><div className={styles.panelHeader}><div><h2>Grievances by Category</h2><p>Distribution of reported issues</p></div><LayoutGrid size={20}/></div><div className={styles.categoryList}>{data.categories.map(category => <div className={styles.categoryItem} key={category.key}><div className={styles.categoryHeader}><span>{category.label}</span><strong>{category.count}</strong></div><div className={styles.progressTrack}><div className={styles.progressFill} style={{width: percentage(category.count) + "%", backgroundColor: "#15803d"}}/></div><span className={styles.percentage}>{percentage(category.count)}% of grievances</span></div>)}</div></article>
        <article className={styles.panel}><div className={styles.panelHeader}><div><h2>Resolution Performance</h2><p>Resolved share of all grievances</p></div><TrendingUp size={20}/></div><div className={styles.resolutionContent}><div className={styles.progressCircle} style={{"--progress": percentage(g.resolved) + "%"}}><div className={styles.circleInner}><CheckCircle2 size={24}/><strong>{percentage(g.resolved)}%</strong><span>Resolved</span></div></div><p className={styles.resolutionMessage}>{g.resolved} of {g.total} grievances resolved. {g.pending + g.in_progress} currently open.</p></div></article>
      </section>
      <section className={styles.attentionPanel}><div className={styles.attentionHeader}><AlertTriangle size={23}/><div><h2>Requires Attention</h2><p>Open issues and approaching deadlines</p></div></div><div className={styles.attentionGrid}><Link to={grievancePath} className={styles.attentionItem}><CircleAlert size={21}/><div><strong>{g.urgent} urgent open grievances</strong></div></Link>{admin && <><Link to={grievancePath} className={styles.attentionItem}><Users size={21}/><div><strong>{g.unassigned} unassigned open grievances</strong></div></Link><Link to="/dashboard/schemes" className={styles.attentionItem}><Clock3 size={21}/><div><strong>{data.expiring_schemes} schemes ending in the next 7 days</strong></div></Link></>}</div></section>
      <section className={styles.section}><h2>Quick Actions</h2><div className={styles.actionsGrid}>{(admin ? actions : [["Assigned grievances", grievancePath, MessageSquare]]).map(([label,path,Icon]) => <Link key={path} to={path} className={styles.actionCard}><div className={styles.actionTop}><Icon size={23}/><ArrowUpRight size={18}/></div><h3>{label}</h3></Link>)}</div></section>
      <section className={styles.section}><div className={styles.sectionHeader}><h2>Recent Grievances</h2><Link to={grievancePath} className={styles.textLink}>View all <ArrowRight size={16}/></Link></div>
        {!data.recent_grievances.length ? <p>No grievances yet.</p> : <div className={styles.recentGrid}>{data.recent_grievances.map(item => <article className={styles.recentCard} key={item.id}><small>{item.reference_id}</small><h3>{item.title}</h3><p>{item.category.replaceAll("_", " ")} · {new Date(item.created_at).toLocaleDateString("en-IN", {timeZone:"Asia/Kolkata"})}</p><div className={styles.recentBadges}><span className={styles.badge + " " + styles[item.status.toLowerCase()]}>{item.status.replaceAll("_"," ")}</span><span className={styles.badge + " " + styles[item.priority.toLowerCase()]}>{item.priority}</span></div><Link className={styles.viewButton} to={`/dashboard/grievances/${item.id}`}>View grievance <ArrowUpRight size={14}/></Link></article>)}</div>}
      </section>
    </>}
    <footer className={styles.footer}><ShieldCheck size={16}/>GramMitra — Empowering transparent village administration.</footer>
  </div>;
}
