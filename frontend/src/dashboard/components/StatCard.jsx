import { ArrowUpRight } from "lucide-react";
import styles from "../modules/StatCard.module.css";

function StatCard({
  label,
  value = 0,
  icon: Icon,
  color = "blue",
  description,
}) {
  return (
    <article className={styles.statCard}>
      <div className={styles.statTop}>
        <div className={`${styles.statIcon} ${styles[color]}`}>
          {Icon && <Icon size={23} />}
        </div>

        <ArrowUpRight
          size={18}
          className={styles.statArrow}
        />
      </div>

      <p className={styles.statLabel}>{label}</p>

      <h3 className={styles.statValue}>
        {value.toLocaleString("en-IN")}
      </h3>

      {description && (
        <span className={styles.statDescription}>
          {description}
        </span>
      )}
    </article>
  );
}

export default StatCard;