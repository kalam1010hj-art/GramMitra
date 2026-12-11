import { Link } from "react-router-dom";
import { ArrowRight, ClipboardList, Droplets, Landmark, Megaphone } from "lucide-react";
import styles from "../../modules/Home.module.css";

const shortcuts = [
  { Icon: Droplets, label: "Utility schedules", href: "#utilities", color: "water" },
  { Icon: Landmark, label: "Schemes", to: "/schemes", color: "schemes" },
  { Icon: Megaphone, label: "Notices", to: "/notices", color: "notices" },
  { Icon: ClipboardList, label: "Track complaint", to: "/profile/grievances", color: "complaints" },
];

export default function HomeHero() {
  return (
    <>
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>GRAM PANCHAYAT SERVICES</span>
          <h1 id="home-title">Village services</h1>
          <Link className={styles.primary} to="/grievances/create">
            Report an issue <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <svg className={styles.landscape} viewBox="0 0 420 220" fill="none" aria-hidden="true" focusable="false">
          <circle cx="294" cy="63" r="30" fill="#f4c47c" opacity=".92" />
          <path d="M0 183C95 161 101 94 193 99c80 5 112 46 227 12v109H0Z" fill="#246e71" />
          <path d="M16 220c119-23 188-95 280-97 52-1 83 12 124 34v63Z" fill="#326983" />
          <path d="M68 220c123-25 166-80 288-71 16 1 41 8 64 17v54Z" fill="#448b88" />
          <path d="M170 220c64-35 145-63 250-44m-199 44c80-29 145-39 199-30m-145 30c55-15 108-20 145-16" stroke="#b9ddd3" strokeOpacity=".7" strokeWidth="2" />
          <path d="M106 137V112l21-19 21 19v25M100 115l27-24 27 24m-32 23v-15h11v15m37-3v-17l15-13 16 13v17m-35-15 19-17 20 17" stroke="#d6e9e5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </section>

      <nav className={styles.shortcuts} aria-label="Quick services">
        {shortcuts.map(({ Icon, label, href, to, color }) => {
          const props = { className: styles.shortcut, "data-color": color };
          const content = (
            <>
              <span className={styles.shortcutIcon}><Icon size={19} aria-hidden="true" /></span>
              <span>{label}</span>
              <ArrowRight className={styles.shortcutArrow} size={15} aria-hidden="true" />
            </>
          );
          return href
            ? <a key={label} href={href} {...props}>{content}</a>
            : <Link key={label} to={to} {...props}>{content}</Link>;
        })}
      </nav>
    </>
  );
}
