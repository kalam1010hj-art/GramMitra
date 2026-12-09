import { useEffect, useState } from "react";
import { Droplets, Zap, Trash2, Settings2, LayoutGrid } from "lucide-react";
import getUtility from "../../services/utility";
import UtilityCard from "../UtilityCard";
import styles from "../../modules/Home.module.css";

const filters = [["ALL","All",LayoutGrid],["WATER","Water",Droplets],["ELECTRICITY","Electricity",Zap],["GARBAGE","Garbage",Trash2],["OTHER","Other",Settings2]];

// Load public schedules once; category buttons filter the already-loaded data.
export default function HomeUtilities() {
  const [utilities, setUtilities] = useState([]);
  const [category, setCategory] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, refresh] = useState(0);

  useEffect(() => {
    let current = true;
    setLoading(true); setError("");
    getUtility().then(({data}) => {
      if (current) setUtilities(Array.isArray(data) ? data.filter(item => item.is_active) : []);
    }).catch(() => { if (current) setError("Utility schedules could not be loaded."); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [revision]);

  const visible = utilities.filter(item => category === "ALL" || item.utility_type === category);
  return <section className={styles.section} id="utilities">
    <div className={styles.sectionHeader}><div><span className={styles.eyebrow}>DAILY ESSENTIALS</span><h2>Plan your day</h2><p>Check the latest published utility schedules.</p></div></div>
    <div className={styles.filters} role="group" aria-label="Utility category">{filters.map(([key,label,Icon])=><button key={key} type="button" aria-pressed={category===key} className={category===key?styles.selected:""} onClick={()=>setCategory(key)}><Icon size={17}/>{label}</button>)}</div>
    {loading ? <p role="status" className={styles.feedback}>Loading schedules…</p> : error ? <div role="alert" className={styles.feedback}>{error} <button type="button" onClick={()=>refresh(v=>v+1)}>Retry</button></div> : !visible.length ? <p className={styles.feedback}>No published schedules or services in this category.</p> : <div className={styles.utilityGrid}>{visible.map(item=><UtilityCard key={item.id} utility={item}/>)}</div>}
  </section>;
}
