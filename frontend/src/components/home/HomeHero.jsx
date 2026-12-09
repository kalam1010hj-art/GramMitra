import { Link } from "react-router-dom";
import { ArrowRight, Leaf, Droplets, Megaphone, MessageSquareText, Landmark } from "lucide-react";
import styles from "../../modules/Home.module.css";

// A clear action replaces the unfinished global search.
export default function HomeHero() {
  return <section className={styles.hero}>
    <div className={styles.heroContent}>
      <span className={styles.eyebrow}><Leaf size={16}/> GRAMMITRA · VILLAGE INFORMATION PORTAL</span>
      <h1>Your village.<br/><span>Closer than ever.</span></h1>
      <p>Know when essential services are available, discover government benefits, and report local problems to your Gram Panchayat.</p>
      <div className={styles.heroActions}><Link className={styles.primary} to="/grievances/create">Report a village issue <ArrowRight size={19}/></Link><Link className={styles.secondary} to="/schemes">Explore schemes</Link></div>
      <span className={styles.heroNote}>One place for village updates, services and complaints.</span>
    </div>
    <div className={styles.heroVisual} aria-label="Illustration of GramMitra features">
      <div className={styles.visualHeader}><div className={styles.visualMark}><Leaf size={24}/></div><div><strong>GramMitra</strong><small>Your village, connected</small></div></div>
      <div className={styles.visualGrid}>{[[Droplets,"Daily essentials"],[Landmark,"Government benefits"],[Megaphone,"Village notices"],[MessageSquareText,"Grievance tracking"]].map(([Icon,label])=><div key={label}><Icon size={24}/><span>{label}</span></div>)}</div>
      <span className={styles.visualCaption}>Explore the tools available in your village portal.</span>
    </div>
  </section>;
}
