import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  CalendarDays,
  Hash,
} from "lucide-react";

import styles from "../modules/GrievanceHeader.module.css";

function GrievanceHeader({
  grievance,
  onEdit,
  onDelete,
  isAdmin = false,
  disabled = false,
}) {
  const formatLabel = (value) => {
    return value?.replaceAll("_", " ");
  };

  return (
    <header className={styles.container}>
      {/* Back Navigation */}

      <Link
        to="/dashboard/grievances"
        className={styles.backLink}
      >
        <ArrowLeft size={17} />
        Back to Grievances
      </Link>

      <div className={styles.headerContent}>
        {/* Grievance Details */}

        <div className={styles.information}>
          <div className={styles.reference}>
            <Hash size={15} />
            {grievance.reference_id ?? "ID Not provided" } 
          </div>

          <h1 className={styles.title}>
            {grievance.title ?? "Title Not provided"}
          </h1>

          <div className={styles.metadata}>
            {/* Status */}

            <span
              className={`${styles.badge} ${
                styles[grievance.status?.toLowerCase()] || ""
              }`}
            >
              <span className={styles.statusDot} />

              {formatLabel(grievance.status)}
            </span>

            {/* Priority */}

            <span
              className={`${styles.badge} ${
                styles[grievance.priority?.toLowerCase()] || ""
              }`}
            >
              {formatLabel(grievance.priority)} Priority
            </span>

            {/* Created Date */}

            <span className={styles.date}>
              <CalendarDays size={16} />

              {new Date(
                grievance.created_at
              ).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>
        </div>

        {/* Admin Actions */}

        {isAdmin && (
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.editButton}
              onClick={onEdit}
              disabled={disabled}
            >
              <Pencil size={16} />
              Edit Grievance
            </button>

            <button
              type="button"
              className={styles.deleteButton}
              onClick={onDelete}
              disabled={disabled}
            >
              <Trash2 size={16} />
              Delete
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default GrievanceHeader;