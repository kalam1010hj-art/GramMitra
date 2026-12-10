import styles from "../modules/ResidentInformation.module.css";

import {
  UserRound,
  Phone,
  Mail,
  AtSign,
  ShieldCheck,
  ContactRound,
} from "lucide-react";

function ResidentInformation({ grievance }) {
  const user = grievance?.user;

  const residentDetails = [
    {
      label: "Full Name",
      value: user?.full_name,
      icon: UserRound,
    },
    {
      label: "Phone Number",
      value: user?.phone,
      icon: Phone,
    },
    {
      label: "Email Address",
      value: user?.email,
      icon: Mail,
    },
    {
      label: "Username",
      value: user?.username,
      icon: AtSign,
    },
    {
      label: "Account Role",
      value: user?.role,
      icon: ShieldCheck,
    },
  ];

  return (
    <section className={styles.container}>
      {/* Card Header */}

      <div className={styles.header}>
        <div className={styles.headerIcon}>
          <ContactRound size={22} />
        </div>

        <div>
          <h2>Resident Information</h2>
          <p>Details of the grievance applicant</p>
        </div>
      </div>

      {/* Resident Profile */}

      <div className={styles.profile}>
        <div className={styles.avatar}>
          {user?.profile_image ? (
            <img
              loading="lazy"
              decoding="async"
              src={user.profile_image}
              alt={user?.full_name || "Resident"}
            />
          ) : (
            <span>
              {user?.full_name?.trim().charAt(0).toUpperCase() || "R"}
            </span>
          )}
        </div>

        <div className={styles.profileInfo}>
          <h3>{user?.full_name || "Resident"}</h3>

          <span className={styles.roleBadge}>
            <ShieldCheck size={13} />
            {user?.role || "Resident"}
          </span>
        </div>
      </div>

      {/* Resident Details */}

      <div className={styles.details}>
        {residentDetails.map(({ label, value, icon: Icon }) => (
          <div className={styles.detailItem} key={label}>
            <div className={styles.detailIcon}>
              <Icon size={19} />
            </div>

            <div className={styles.detailContent}>
              <span className={styles.label}>{label}</span>

              <p className={styles.value}>
                {value || "Not provided"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default ResidentInformation;