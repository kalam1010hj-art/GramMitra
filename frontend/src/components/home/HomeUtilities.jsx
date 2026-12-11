import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";
import getUtility from "../../services/utility";
import UtilityCard from "../UtilityCard";
import styles from "../../modules/Home.module.css";

const categories = [
  ["WATER", "Water"],
  ["ELECTRICITY", "Electricity"],
  ["GARBAGE", "Garbage"],
  ["OTHER", "Other"],
];

function ScheduleLoading() {
  return (
    <div role="status">
      <span className={styles.visuallyHidden}>Loading service timings</span>
      <div className={styles.utilityGrid} aria-hidden="true">
        {[0, 1].map(index => (
          <div className={styles.skeletonCard} key={index}>
            <div className={styles.skeletonHeader}>
              <span className={styles.skeletonIcon} />
              <span className={styles.skeletonTitle} />
            </div>
            <div className={styles.skeletonRow}>
              <span className={styles.skeletonTime} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HomeUtilities() {
  const [utilities, setUtilities] = useState([]);
  const [category, setCategory] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, refresh] = useState(0);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    getUtility()
      .then(({ data }) => {
        if (current) setUtilities(Array.isArray(data) ? data.filter(item => item.is_active) : []);
      })
      .catch(() => {
        if (current) setError("Utility schedules could not be loaded.");
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => { current = false; };
  }, [revision]);

  const available = categories.filter(([key]) => utilities.some(item => item.utility_type === key));
  const showFilters = !loading && !error && available.length > 1;
  const selected = showFilters && available.some(([key]) => key === category) ? category : "ALL";
  const visible = utilities.filter(item => selected === "ALL" || item.utility_type === selected);

  return (
    <section className={styles.section} id="utilities" aria-labelledby="utilities-title">
      <div className={styles.sectionHeader}>
        <div className={styles.sectionTitle}>
          <span className={styles.sectionIcon}><Clock3 size={18} aria-hidden="true" /></span>
          <h2 id="utilities-title">Service timings</h2>
        </div>
        {showFilters && (
          <div className={styles.filters} role="group" aria-label="Utility category">
            {[["ALL", "All"], ...available].map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={selected === key}
                className={selected === key ? styles.selected : undefined}
                onClick={() => setCategory(key)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      {loading ? (
        <ScheduleLoading />
      ) : error ? (
        <div role="alert" className={styles.feedback}>
          {error} <button type="button" onClick={() => refresh(value => value + 1)}>Retry</button>
        </div>
      ) : visible.length === 0 ? (
        <p className={styles.feedback}>No utility schedules have been published yet.</p>
      ) : (
        <div className={styles.utilityGrid}>
          {visible.map(item => <UtilityCard key={item.id} utility={item} compact />)}
        </div>
      )}
    </section>
  );
}
