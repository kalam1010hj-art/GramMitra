import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";
import getUtility from "../../services/utility";
import UtilityCard from "../UtilityCard";
import Loading from "../Loading";
import styles from "../../modules/Home.module.css";

const categories = [
  ["WATER", "Water"],
  ["ELECTRICITY", "Electricity"],
  ["GARBAGE", "Garbage"],
  ["OTHER", "Other"],
];

const SCHEDULE_TIMEOUT_MS = 90_000;

export default function HomeUtilities() {
  const [utilities, setUtilities] = useState([]);
  const [category, setCategory] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, refresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    getUtility({ signal, timeout: SCHEDULE_TIMEOUT_MS })
      .then(({ data }) => {
        if (signal.aborted) return;
        if (!Array.isArray(data)) throw new Error("Unexpected utility response");
        setUtilities(data.filter(item => item.is_active));
      })
      .catch(error => {
        if (signal.aborted) return;
        setError(error.code === "ECONNABORTED" || error.code === "ETIMEDOUT"
          ? "Service timings took too long to load."
          : "Service timings could not be loaded.");
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [revision]);

  function retry() {
    setError("");
    setLoading(true);
    refresh(value => value + 1);
  }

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
        <Loading compact message="Loading service timings…" />
      ) : error ? (
        <div role="alert" className={styles.feedback}>
          {error} <button type="button" onClick={retry}>Retry</button>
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
