import { MessageSquare, CheckCircle2, Clock3, Timer } from "lucide-react";
import styles from "../../modules/Analytics.module.css";

// Keep the four most useful metrics visible without lengthy descriptions.
export default function AnalyticsMetrics({ totals }) {
  const rate = totals.total ? Math.round(totals.resolved / totals.total * 100) : 0;
  const cards = [
    ["Submitted", totals.total, MessageSquare],
    ["Open", totals.pending + totals.in_progress, Clock3],
    ["Resolved", rate + "%", CheckCircle2],
    ["Avg. resolution", totals.average_resolution_hours == null ? "—" : totals.average_resolution_hours + " h", Timer],
  ];
  return <div className={styles.metrics}>{cards.map(([label,value,Icon]) => <article className={styles.metric} key={label}><span className={styles.icon}><Icon size={20}/></span><span>{label}</span><strong>{value}</strong></article>)}</div>;
}
