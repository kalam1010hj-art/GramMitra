import styles from "../../modules/Analytics.module.css";

// Responsive cards show assigned workload without exposing contact details.
export default function AnalyticsWorkload({ rows, unassigned }) {
  return <section className={styles.panel}><div className={styles.labelRow}><h2>Official workload</h2><span className={styles.tag}>{unassigned} unassigned open</span></div><p className={styles.caption}>Up to 10 officials, ordered by open assignments.</p>
    {!rows.length ? <p className={styles.caption}>No assigned grievances in this period.</p> : <div className={styles.workload}>{rows.map(row => <article key={row.assigned_to_id}><strong>{row.assigned_to__full_name}</strong><div className={styles.labelRow}><span>Assigned {row.total}</span><span>Open {row.open}</span><span>Resolved {row.resolved}</span></div></article>)}</div>}
  </section>;
}
