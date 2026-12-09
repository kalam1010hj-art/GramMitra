import { Link } from "react-router-dom";
import { ArrowRight, Leaf, GraduationCap, HeartPulse, House, BriefcaseBusiness, HandHeart, Users, BookOpen, Landmark } from "lucide-react";
import { schemeCategories } from "../../config/schemeCategories";
import styles from "../../modules/Home.module.css";

const icons = [Leaf,GraduationCap,HeartPulse,House,BriefcaseBusiness,HandHeart,Users,BookOpen,Landmark];

// Links carry the exact category value accepted by the public schemes API.
export default function HomeSchemes() {
  return <section className={styles.section} id="schemes"><div className={styles.sectionHeader}><div><span className={styles.eyebrow}>GOVERNMENT BENEFITS</span><h2>Find support that fits your needs</h2><p>Explore eligibility, documents and official application links.</p></div><Link className={styles.textLink} to="/schemes">All schemes <ArrowRight size={17}/></Link></div>
    <div className={styles.schemeGrid}>{schemeCategories.map((category,index)=>{const Icon=icons[index];return <Link key={category.value} className={styles.schemeCard} to={`/schemes?category=${category.value}`}><span className={styles.icon}><Icon size={23}/></span><div><h3>{category.label}</h3><p>{category.description}</p></div><ArrowRight size={17} className={styles.cardArrow}/></Link>})}</div>
  </section>;
}
