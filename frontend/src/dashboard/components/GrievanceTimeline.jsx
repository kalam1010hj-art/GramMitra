import styles from "../modules/GrievanceTimeline.module.css";

export default function GrievanceTimeline({ grievance }) {
  const updates = grievance?.updates ?? [];
  const label = value => value?.replaceAll("_", " ") || "Unknown";
  return (
    <section className={styles.card}>
      <h2>Activity Timeline</h2>
      {updates.length === 0 && <p>No official updates yet.</p>}
      <ol className={styles.timeline}>
        {updates.map(update => (
          <li key={update.id}>
            <strong>{label(update.old_status)} → {label(update.new_status)}</strong>
            <p>{update.message}</p>
            <small>{update.updated_by_name || "Official"} · {new Date(update.created_at).toLocaleString("en-IN")}</small>
          </li>
        ))}
        <li><strong>Grievance submitted</strong><p>{grievance?.created_at ? new Date(grievance.created_at).toLocaleString("en-IN") : ""}</p></li>
      </ol>
    </section>
  );
}
