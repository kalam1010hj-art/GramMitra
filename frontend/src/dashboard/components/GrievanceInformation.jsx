import {
  FileText,
  MapPin,
  Tag,
  CalendarDays,
  ImageIcon,
  ExternalLink,
} from "lucide-react";

import styles from "../modules/GrievanceInformation.module.css";

function GrievanceInformation({ grievance }) {
  const information = [
    {
      label: "Category",
      value: grievance.category?.replaceAll("_", " "),
      icon: Tag,
    },
    {
      label: "Location",
      value: grievance.location,
      icon: MapPin,
    },
    {
      label: "Submitted On",
      value: new Date(
        grievance.created_at
      ).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      icon: CalendarDays,
    },
  ];

  return (
    <section className={styles.container}>
      {/* Section Header */}

      <div className={styles.sectionHeader}>
        <div className={styles.headerIcon}>
          <FileText size={21} />
        </div>

        <div>
          <h2>Grievance Information</h2>

          <p>Original complaint submitted by the resident</p>
        </div>
      </div>

      {/* Information Grid */}

      <div className={styles.informationGrid}>
        {information.map(({ label, value, icon: Icon }) => (
          <div className={styles.infoItem} key={label}>
            <div className={styles.infoIcon}>
              <Icon size={18} />
            </div>

            <div className={styles.infoContent}>
              <span className={styles.label}>
                {label}
              </span>

              <p className={styles.value}>
                {value || "Not provided"}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Complaint Description */}

      <div className={styles.descriptionSection}>
        <h3>Complaint Description</h3>

        <p className={styles.description}>
          {grievance.description || "No description provided."}
        </p>
      </div>

      {/* Attachment */}

      <div className={styles.attachmentSection}>
        <div className={styles.attachmentHeader}>
          <h3>
            <ImageIcon size={18} />
            Attachment
          </h3>

          {grievance.image && (
            <a
              href={grievance.image}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.viewLink}
            >
              View Full Image
              <ExternalLink size={14} />
            </a>
          )}
        </div>

        {grievance.image ? (
          <a
            href={grievance.image}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.imageContainer}
          >
            <img
              decoding="async"
              src={grievance.image}
              alt={`Attachment for ${grievance.title}`}
              className={styles.image}
              loading="lazy"
            />
          </a>
        ) : (
          <div className={styles.noAttachment}>
            <ImageIcon size={32} />

            <p>No attachment provided</p>

            <span>
              The resident did not upload an image.
            </span>
          </div>
        )}
      </div>
    </section>
  );
}

export default GrievanceInformation;