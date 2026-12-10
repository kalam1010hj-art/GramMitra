import { Link } from "react-router-dom";
import { ArrowRight, Leaf, Droplets, Megaphone, MessageSquareText, Landmark } from "lucide-react";
import styles from "../../modules/Home.module.css";

const shortcuts = [
  { Icon: Droplets, label: "Utility schedules", href: "#utilities" },
  { Icon: Landmark, label: "Government schemes", to: "/schemes" },
  { Icon: Megaphone, label: "Village notices", to: "/notices" },
  { Icon: MessageSquareText, label: "Track a complaint", to: "/profile/grievances" },
];

export default function HomeHero() {
  return (
    <section className={styles.hero}>
      <div className={styles.heroContent}>
        <span className={styles.eyebrow}><Leaf size={16} aria-hidden="true" /> Village information portal</span>
        <h1>Village services<br /><span>in one place</span></h1>
        <p>Find utility schedules, check government schemes, and report local issues to your Gram Panchayat.</p>
        <div className={styles.heroActions}>
          <Link className={styles.primary} to="/grievances/create">Report an issue <ArrowRight size={17} aria-hidden="true" /></Link>
          <Link className={styles.secondary} to="/schemes">Explore schemes</Link>
        </div>
      </div>
      <nav className={styles.heroVisual} aria-label="Quick services">
        <div className={styles.visualHeader}>
          <span className={styles.visualMark}><Leaf size={20} aria-hidden="true" /></span>
          <div><strong>Quick services</strong><small>Choose where to go</small></div>
        </div>
        <div className={styles.visualGrid}>
          {shortcuts.map(({ Icon, label, href, to }) => {
            const content = <><Icon size={18} aria-hidden="true" /><span>{label}</span></>;
            return href ? <a key={label} href={href}>{content}</a> : <Link key={label} to={to}>{content}</Link>;
          })}
        </div>
      </nav>
    </section>
  );
}
