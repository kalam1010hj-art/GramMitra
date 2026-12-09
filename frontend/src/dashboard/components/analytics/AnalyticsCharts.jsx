import styles from "../../modules/Analytics.module.css";

// A lightweight CSS chart: no charting dependency or horizontal scrolling.
export function TrendChart({ rows }) {
  const max = Math.max(1, ...rows.map(row => row.count));
  return <section className={styles.panel}><h2>Submission trend</h2>
    <div className={styles.chart} role="img" aria-label={`Daily submissions, peak ${max === 1 && rows.every(row => !row.count) ? 0 : max}`}>
      {rows.map(row => <div key={row.date} className={styles.barSlot} title={`${row.date}: ${row.count}`}><div className={styles.bar} style={{height: (row.count / max * 100) + "%"}} /></div>)}
    </div>
    <div className={styles.chartDates}><span>{rows[0]?.date}</span><span>{rows.at(-1)?.date}</span></div>
    <p className={styles.caption}>Daily new grievances · peak {Math.max(0, ...rows.map(row => row.count))}</p>
  </section>;
}

// Display counts and proportional bars for category, priority and status.
export function BreakdownChart({ title, rows, total }) {
  return <section className={styles.panel}><h2>{title}</h2><div className={styles.breakdown}>{rows.map(row => <div key={row.label}><div className={styles.labelRow}><span>{row.label}</span><strong>{row.count}</strong></div><div className={styles.track}><div style={{width: (total ? row.count / total * 100 : 0) + "%"}} /></div></div>)}</div></section>;
}
