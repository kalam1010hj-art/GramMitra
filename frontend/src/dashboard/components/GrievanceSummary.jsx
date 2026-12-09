import styles from "../modules/GrievanceSummary.module.css";

import {
  ClipboardList,
  MapPin,
  CalendarDays,
  UserRound,
  Tag,
  Flag,
  Activity,
  Hash,
} from "lucide-react";

function GrievanceSummary({ grievance }) {
  if (!grievance) return null;

  function formatLabel(value) {
    return value?.replaceAll("_", " ") ?? "Not available";
  }

  const summaryItems = [
    {
      label: "Reference ID",
      value: grievance.reference_id,
      icon: Hash,
    },
    {
      label: "Category",
      value: formatLabel(grievance.category),
      icon: Tag,
    },
    {
      label: "Location",
      value: grievance.location,
      icon: MapPin,
    },
    {
      label: "Assigned Official",
      value: grievance.assigned_to?.full_name ?? "Unassigned",
      icon: UserRound,
    },
    {
      label: "Submitted On",
      value: grievance.created_at
        ? new Date(grievance.created_at).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        : "Not available",
      icon: CalendarDays,
    },
  ];

  return (
    <section className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerIcon}>
          <ClipboardList size={23} />
        </div>

        <div>
          <h2>Grievance Summary</h2>
          <p>Quick overview of the registered grievance</p>
        </div>
      </div>

      {/* Title */}
      <div className={styles.titleSection}>
        <span>Complaint title</span>
        <h3>{grievance.title}</h3>
      </div>

      {/* Status and Priority */}
      <div className={styles.badgeContainer}>
        <div
          className={`${styles.badge} ${
            styles[grievance.status?.toLowerCase()] ?? ""
          }`}
        >
          <Activity size={15} />
          {formatLabel(grievance.status)}
        </div>

        <div
          className={`${styles.badge} ${
            styles[grievance.priority?.toLowerCase()] ?? ""
          }`}
        >
          <Flag size={15} />
          {formatLabel(grievance.priority)} Priority
        </div>
      </div>

      {/* Summary Information */}
      <div className={styles.summaryGrid}>
        {summaryItems.map(({ label, value, icon: Icon }) => (
          <div className={styles.summaryItem} key={label}>
            <div className={styles.itemIcon}>
              <Icon size={19} />
            </div>

            <div className={styles.itemContent}>
              <span>{label}</span>
              <p>{value || "Not available"}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default GrievanceSummary;