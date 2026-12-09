import { Link } from "react-router-dom";
import { MessageSquareText, ClipboardList, Megaphone, ArrowRight, Leaf } from "lucide-react";
import styles from "../../modules/Home.module.css";

const actions = [
  [MessageSquareText,"Report an issue","Tell the Panchayat about a local problem.","/grievances/create"],
  [ClipboardList,"Track your complaint","Check the status of complaints you submitted.","/profile/grievances"],
  [Megaphone,"Stay updated","Read the latest village announcements.","/notices"],
];
const faqs = [
  ["How do I report a village problem?","Sign in, open the grievance form, select the issue category, and provide a description and location. You can attach a photo if available."],
  ["How do I track my complaint?","Open My Grievances from your profile to see your submitted complaints and their current status. Select a complaint to view its details and updates."],
  ["Can I apply for government schemes here?","GramMitra provides scheme information, eligibility and official website links when available. Applications are handled through the relevant government portal or office."],
  ["Are utility timings guaranteed?","The schedules show published service timings. Actual availability can change due to maintenance or local conditions."],
];

// Use native details/summary for accessible FAQ accordions without extra JS.
export default function HomeHelp() {
  return <>
    <section className={styles.helpBand}><div className={styles.section}><div className={styles.sectionHeader}><div><span className={styles.eyebrow}>HERE TO HELP</span><h2>What can we help you with?</h2></div></div><div className={styles.actionGrid}>{actions.map(([Icon,title,description,path])=><Link key={path} to={path} className={styles.actionCard}><span className={styles.icon}><Icon size={23}/></span><h3>{title}</h3><p>{description}</p><span className={styles.textLink}>Get started <ArrowRight size={15}/></span></Link>)}</div></div></section>
    <section className={styles.section} id="faq"><div className={styles.sectionHeader}><div><span className={styles.eyebrow}>COMMON QUESTIONS</span><h2>Good to know</h2></div></div><div className={styles.faq}>{faqs.map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
    <footer className={styles.footer}><div><span className={styles.footerBrand}><Leaf size={22}/> GramMitra</span><p>Connecting villages, empowering communities.</p></div><nav aria-label="Footer navigation"><Link to="/schemes">Schemes</Link><Link to="/notices">Notices</Link><Link to="/grievances">Complaints</Link><Link to="/profile">My account</Link></nav></footer>
  </>;
}
