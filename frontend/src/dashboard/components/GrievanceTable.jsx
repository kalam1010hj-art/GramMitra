import styles from "../modules/GrievanceTable.module.css";

import {
  Eye,
  ClipboardList,
  Clock3,
  LoaderCircle,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import { Link } from "react-router-dom";

const STATUS_CONFIG = {
  PENDING: {
    label: "Pending",
    icon: Clock3,
    className: styles.pending,
  },
  IN_PROGRESS: {
    label: "In Progress",
    icon: LoaderCircle,
    className: styles.inProgress,
  },
  RESOLVED: {
    label: "Resolved",
    icon: CheckCircle2,
    className: styles.resolved,
  },
  REJECTED: {
    label: "Rejected",
    icon: XCircle,
    className: styles.rejected,
  },
};

const PRIORITY_CONFIG = {
  LOW: styles.low,
  MEDIUM: styles.medium,
  HIGH: styles.high,
  URGENT: styles.urgent,
};

function GrievanceTable({ grievances = [] }) {
  function formatDate(value) {
    if (!value) return "—";

    return new Date(value).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });
  }

  function formatLabel(value) {
    if (!value) return "—";

    return value
      .toLowerCase()
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  return (
    <section className={styles.tableContainer}>
      {/* Table Header */}

      <div className={styles.tableHeader}>
        <div className={styles.headerContent}>
          <div className={styles.headerIcon}>
            <ClipboardList size={22} />
          </div>

          <div>
            <h2>Grievance Records</h2>
            <p>Review and manage registered grievances.</p>
          </div>
        </div>

        <span className={styles.recordCount}>
          {grievances.length} Records
        </span>
      </div>

      {/* Table */}

      <div className={styles.tableWrapper} tabIndex={0} role="region" aria-label="Grievances table">
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Reference ID</th>
              <th scope="col">Grievance</th>
              <th scope="col">Category</th>
              <th scope="col">Status</th>
              <th scope="col">Priority</th>
              <th scope="col">Reported Date</th>
              <th scope="col">Action</th>
            </tr>
          </thead>

          <tbody>
            {grievances.map((grievance) => {
              const status = STATUS_CONFIG[grievance.status];
              const StatusIcon = status?.icon;

              return (
                <tr key={grievance.id}>
                  {/* Reference ID */}

                  <td>
                    <span className={styles.referenceId}>
                      {grievance.reference_id}
                    </span>
                  </td>

                  {/* Grievance */}

                  <td className={styles.grievanceCell}>
                    <span
                      className={styles.grievanceTitle}
                      title={grievance.title}
                    >
                      {grievance.title}
                    </span>

                    {grievance.location && (
                      <span className={styles.location}>
                        {grievance.location}
                      </span>
                    )}
                  </td>

                  {/* Category */}

                  <td>
                    <span className={styles.category}>
                      {formatLabel(grievance.category)}
                    </span>
                  </td>

                  {/* Status */}

                  <td>
                    <span
                      className={`${styles.statusBadge} ${
                        status?.className || ""
                      }`}
                    >
                      {StatusIcon && <StatusIcon size={14} />}

                      {status?.label || formatLabel(grievance.status)}
                    </span>
                  </td>

                  {/* Priority */}

                  <td>
                    <span
                      className={`${styles.priorityBadge} ${
                        PRIORITY_CONFIG[grievance.priority] || ""
                      }`}
                    >
                      <span className={styles.priorityDot}></span>

                      {formatLabel(grievance.priority)}
                    </span>
                  </td>

                  {/* Date */}

                  <td className={styles.dateCell}>
                    {formatDate(grievance.created_at)}
                  </td>

                  {/* Action */}

                  <td>
                    <Link
                      to={`/dashboard/grievances/${grievance.id}`}
                      className={styles.viewButton}
                      aria-label={`View grievance ${grievance.reference_id}`}
                    >
                      <Eye size={16} />
                      View
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Table Footer */}

      <div className={styles.tableFooter}>
        <p>
          Showing <strong>{grievances.length}</strong> grievance records
        </p>
      </div>
    </section>
  );
}

export default GrievanceTable;