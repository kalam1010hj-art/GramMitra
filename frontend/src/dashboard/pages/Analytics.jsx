import { useContext, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { RefreshCw, ChartNoAxesCombined } from "lucide-react";
import { AuthContext } from "../../context/AuthProvider";
import getAnalytics from "../services/analytics";
import AnalyticsMetrics from "../components/analytics/AnalyticsMetrics";
import { TrendChart, BreakdownChart } from "../components/analytics/AnalyticsCharts";
import AnalyticsWorkload from "../components/analytics/AnalyticsWorkload";
import styles from "../modules/Analytics.module.css";

// Both routes reuse one report page, with independent backend permissions.
export default function Analytics({ personal = false }) {
  const { user, IsAuthenticated } = useContext(AuthContext);
  if (!IsAuthenticated) return <Navigate to="/login/" replace />;
  if (user?.role !== (personal ? "official" : "admin")) return <Navigate to="/dashboard" replace />;
  return <AnalyticsContent personal={personal} userId={user.id} />;
}

function AnalyticsContent({ personal, userId }) {
  const [days, setDays] = useState(30);
  const [revision, refresh] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch fresh results when the date range changes; ignore obsolete responses.
  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    setData(null);
    getAnalytics(days).then(({data}) => { if (current) setData(data); })
      .catch(err => { if (current) setError(err.response?.data?.detail || "Unable to load the report."); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [days, revision, personal, userId]);

  const totals = data?.totals;
  const statuses = totals ? [["Pending","pending"],["In progress","in_progress"],["Resolved","resolved"],["Rejected","rejected"]].map(([label,key]) => ({ label,count:totals[key] })) : [];

  return <main className={styles.page}>
    <header className={styles.header}><div><span className={styles.eyebrow}><ChartNoAxesCombined size={16}/> Insights</span><h1>{personal ? "My Performance" : "Reports & Analytics"}</h1><p>{personal ? "Your currently assigned grievances." : "Village grievance insights."}</p></div>
      <div className={styles.controls}><label>Period<select value={days} onChange={e => setDays(Number(e.target.value))}>{[7,30,90].map(n => <option value={n} key={n}>Last {n} days</option>)}</select></label><button disabled={loading} onClick={() => refresh(v=>v+1)} aria-label="Refresh report"><RefreshCw size={18}/></button></div></header>
    {loading && <p role="status" className={styles.panel}>Loading report…</p>}
    {error && <div className={styles.panel} role="alert">{error} <button onClick={() => refresh(v=>v+1)}>Retry</button></div>}
    {data && !loading && !error && <>
      <AnalyticsMetrics totals={totals}/>
      <p className={styles.caption}>Submitted {data.start} to {data.end} · current status · {totals.urgent} urgent open</p>
      <TrendChart rows={data.trend}/>
      <div className={styles.grid}><BreakdownChart title="Status" rows={statuses} total={totals.total}/><BreakdownChart title="Categories" rows={data.categories} total={totals.total}/><BreakdownChart title="Priority" rows={data.priorities} total={totals.total}/></div>
      {!personal && <AnalyticsWorkload rows={data.workload ?? []} unassigned={data.unassigned}/>}
    </>}
  </main>;
}
