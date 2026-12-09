import { useContext, useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthProvider";
import { getMyGrievances } from "../services/myAccount";
import ScrollTarget from "../dashboard/components/ScrollTarget";
import styles from "../modules/MyAccount.module.css";

const statuses = ["PENDING", "IN_PROGRESS", "RESOLVED", "REJECTED"];
const label = value => value.toLowerCase().replaceAll("_", " ");

// The API independently enforces ownership; this guard improves navigation.
export default function MyGrievances() {
  const { IsAuthenticated, user } = useContext(AuthContext);
  if (!IsAuthenticated || !user) return <Navigate to="/login/" replace />;
  return <GrievanceList key={user.id} />;
}

function GrievanceList() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [revision, refresh] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Reload when the search, filter, or page changes; ignore stale responses.
  useEffect(() => {
    let current = true;
    setLoading(true); setError("");
    getMyGrievances({ search: query, status, page })
      .then(({data}) => { if (current) setData(data); })
      .catch(err => { if (current) setError(err.response?.data?.detail || "Unable to load your grievances."); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [query, status, page, revision]);

  return <main className={styles.page}>
    <header className={styles.heading}><div><Link to="/profile">← My profile</Link><h1>My Grievances</h1><p>Track complaints submitted by you.</p></div><Link className={styles.primary} to="/grievances/create">+ New grievance</Link></header>
    <div className={styles.metrics}>{[["Total","total"],["Pending","pending"],["In progress","in_progress"],["Resolved","resolved"],["Rejected","rejected"]].map(([name,key]) => <article key={key}><span>{name}</span><strong>{data?.stats?.[key] ?? "—"}</strong></article>)}</div>
    <form className={styles.filters} onSubmit={e => { e.preventDefault(); setQuery(search.trim()); setPage(1); }}>
      <label>Search<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Title or reference ID"/></label>
      <label>Status<select value={status} onChange={e=>{setStatus(e.target.value);setPage(1);}}><option value="">All statuses</option>{statuses.map(s=><option value={s} key={s}>{label(s)}</option>)}</select></label>
      <button type="submit">Search</button>
    </form>
    {loading ? <p role="status">Loading grievances…</p> : error ? <ScrollTarget targetKey={error}><div className={styles.error} role="alert">{error} <button onClick={()=>refresh(v=>v+1)}>Retry</button></div></ScrollTarget> : !data?.results.length ? <div className={styles.card}><h2>No grievances found</h2><p>Try another filter or submit a new complaint.</p></div> :
      <div className={styles.grid}>{data.results.map(g=><article className={styles.card} key={g.id}><small>{g.reference_id}</small><h2>{g.title}</h2><p>{label(g.category)} · {new Date(g.created_at).toLocaleDateString("en-IN")}</p><div className={styles.badges}><span>{label(g.status)}</span><span>{label(g.priority)} priority</span></div><Link className={styles.primary} to={`/grievances/${g.id}`}>View details →</Link></article>)}</div>}
    {!loading && !error && data && <footer className={styles.pagination}><span>{data.count} records · Page {page}</span><button disabled={!data.previous} onClick={()=>setPage(p=>p-1)}>Previous</button><button disabled={!data.next} onClick={()=>setPage(p=>p+1)}>Next</button></footer>}
  </main>;
}
