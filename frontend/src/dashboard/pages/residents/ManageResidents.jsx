import { useContext, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../../../context/AuthProvider";
import { getResidents, getResident, patchResident } from "../../services/residentManagement";
import styles from "../../modules/ManageResidents.module.css";

const initial = { search: "", status: "", ward: "" };
const errorText = error => {
  const data = error.response?.data;
  if (typeof data?.detail === "string") return data.detail;
  if (data && typeof data === "object") return Object.entries(data).map(([key, value]) => key + ": " + (Array.isArray(value) ? value.join(" ") : String(value))).join(" ");
  return "Unable to complete the request. Please try again.";
};

export default function ManageResidents() {
  const { user, IsAuthenticated } = useContext(AuthContext);
  if (!IsAuthenticated) return <Navigate to="/login/" replace />;
  if (user?.role !== "admin") return <Navigate to="/dashboard" replace />;
  return <ResidentDirectory />;
}

function ResidentDirectory() {
  const [draft, setDraft] = useState(initial);
  const [query, setQuery] = useState(initial);
  const [page, setPage] = useState(1);
  const [revision, refresh] = useState(0);
  const [result, setResult] = useState({ results: [], stats: {}, count: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [detailBusy, setDetailBusy] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    getResidents({ ...query, page }).then(({ data }) => {
      if (current) setResult(data);
    }).catch(err => { if (current) setError(errorText(err)); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [query, page, revision]);

  async function open(id) {
    setDetailBusy(true);
    setDetailError("");
    setNotice("");
    try {
      const { data } = await getResident(id);
      setSelected(data);
    } catch (err) { setDetailError(errorText(err)); }
    finally { setDetailBusy(false); }
  }

  async function save(payload) {
    if (!selected || detailBusy) return;
    if (payload.is_active === false && selected.is_active &&
        !window.confirm("Deactivate this resident and revoke their login token? Their grievances will be preserved.")) return;
    setDetailBusy(true);
    setDetailError("");
    setNotice("");
    try {
      const { data } = await patchResident(selected.id, payload);
      setSelected(data);
      setNotice("Resident details saved.");
      setPage(1);
      refresh(value => value + 1);
    } catch (err) { setDetailError(errorText(err)); }
    finally { setDetailBusy(false); }
  }

  return <main className={styles.page}>
    <header><h1>Manage Residents</h1><p>Review registered residents, contact details and account access.</p></header>
    <div className={styles.stats}>
      {["total", "active", "inactive"].map(key => <article key={key}><span>{key} residents</span><strong>{result.stats?.[key] ?? "—"}</strong></article>)}
    </div>
    <form className={styles.filters} onSubmit={event => { event.preventDefault(); setPage(1); setQuery({ ...draft }); }}>
      <label>Search<input value={draft.search} onChange={e => setDraft({ ...draft, search: e.target.value })} placeholder="Name, username, phone or email" /></label>
      <label>Status<select value={draft.status} onChange={e => setDraft({ ...draft, status: e.target.value })}><option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
      <label>Ward<input type="number" min="0" max="999999999" value={draft.ward} onChange={e => setDraft({ ...draft, ward: e.target.value })} /></label>
      <button type="submit">Apply filters</button><button type="button" onClick={() => { setDraft(initial); setQuery({ ...initial }); setPage(1); }}>Reset</button>
    </form>
    {detailError && <p role="alert" className={styles.error}>{detailError}</p>}
    {notice && <p role="status" className={styles.success}>{notice}</p>}
    {selected && <ResidentEditor key={selected.id + ":" + revision} resident={selected} busy={detailBusy} onSave={save} onClose={() => { setSelected(null); setDetailError(""); }} />}
    <section className={styles.card} aria-busy={loading}>
      {loading ? <p role="status">Loading residents…</p> : error ? <div role="alert"><p>{error}</p><button onClick={() => refresh(value => value + 1)}>Retry</button></div> : !result.results.length ? <p>No matching residents.</p> :
      <div className={styles.tableWrap}><table><thead><tr><th>Resident</th><th>Contact</th><th>Ward</th><th>Grievances</th><th>Status</th><th>Action</th></tr></thead><tbody>
      {result.results.map(resident => <tr key={resident.id}><td><strong>{resident.full_name}</strong><small>@{resident.username}</small></td><td>{resident.phone}<small>{resident.email}</small></td><td>{resident.ward_number ?? "—"}</td><td>{resident.grievance_count}</td><td><span className={resident.is_active ? styles.active : styles.inactive}>{resident.is_active ? "Active" : "Inactive"}</span></td><td><button disabled={detailBusy} onClick={() => open(resident.id)}>Manage</button></td></tr>)}
      </tbody></table></div>}
      {!loading && !error && <footer className={styles.actions}><span>{result.count} matching residents · Page {page}</span><button disabled={!result.previous} onClick={() => setPage(value => value - 1)}>Previous</button><button disabled={!result.next} onClick={() => setPage(value => value + 1)}>Next</button></footer>}
    </section>
  </main>;
}

function ResidentEditor({ resident, busy, onSave, onClose }) {
  const [form, setForm] = useState({ full_name: resident.full_name, email: resident.email, phone: resident.phone, ward_number: resident.ward_number ?? "", is_active: resident.is_active });
  const change = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  return <form className={styles.card} onSubmit={e => { e.preventDefault(); onSave({ ...form, full_name: form.full_name.trim(), ward_number: form.ward_number === "" ? null : Number(form.ward_number) }); }}>
    <h2>Resident details</h2><p>@{resident.username} · Registered {new Date(resident.created_at).toLocaleDateString("en-IN")} · {resident.grievance_count} grievances</p>
    <fieldset disabled={busy} className={styles.editor}>
      <label>Full name<input name="full_name" value={form.full_name} onChange={change} required maxLength={150} /></label>
      <label>Email<input name="email" type="email" value={form.email} onChange={change} /></label>
      <label>Phone<input name="phone" value={form.phone} onChange={change} required maxLength={15} /></label>
      <label>Ward<input name="ward_number" type="number" min="0" max="999999999" value={form.ward_number} onChange={change} /></label>
      <label className={styles.checkbox}><input name="is_active" type="checkbox" checked={form.is_active} onChange={change} /> Active account</label>
      <div className={styles.actions}><button type="button" onClick={onClose}>Close</button><button type="submit">{busy ? "Saving…" : "Save resident"}</button></div>
    </fieldset>
  </form>;
}
