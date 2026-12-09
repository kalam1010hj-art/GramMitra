import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Megaphone, ArrowRight } from "lucide-react";
import { getLatestNotices } from "../../services/notices";
import styles from "../../modules/Home.module.css";

// Display real published notices rather than fabricated announcements.
export default function HomeNotices() {
  const [notices,setNotices]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [revision,refresh]=useState(0);
  useEffect(()=>{
    let current=true;
    setLoading(true);setError("");
    getLatestNotices().then(({data})=>{if(current)setNotices(data.results ?? []);})
      .catch(()=>{if(current)setError("Notices could not be loaded.");})
      .finally(()=>{if(current)setLoading(false);});
    return ()=>{current=false;};
  },[revision]);
  return <section className={styles.section} id="notices"><div className={styles.sectionHeader}><div><span className={styles.eyebrow}>STAY INFORMED</span><h2>Latest village notices</h2><p>Announcements published on the village notice board.</p></div><Link className={styles.textLink} to="/notices">All notices <ArrowRight size={17}/></Link></div>
    {loading?<p role="status" className={styles.feedback}>Loading notices…</p>:error?<div role="alert" className={styles.feedback}>{error} <button onClick={()=>refresh(v=>v+1)}>Retry</button></div>:!notices.length?<p className={styles.feedback}>No notices have been published yet.</p>:<div className={styles.noticeGrid}>{notices.slice(0,3).map(notice=><Link key={notice.id} className={styles.noticeCard} to={`/notices/${notice.id}`}><span className={styles.icon}><Megaphone size={22}/></span><div className={styles.noticeMeta}><time dateTime={notice.published_at}>{new Date(notice.published_at).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Kolkata"})}</time>{notice.is_important&&<span>Important</span>}</div><h3>{notice.title}</h3><p>{notice.description}</p><span className={styles.textLink}>Read notice <ArrowRight size={15}/></span></Link>)}</div>}
  </section>;
}
