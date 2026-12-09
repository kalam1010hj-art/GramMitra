import { useContext, useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { AuthContext } from "../../../context/AuthProvider";
import { getSchemes, createScheme, patchScheme, deleteScheme } from "../../services/schemeManagement";
import ScrollTarget from "../../components/ScrollTarget";
import styles from "../../modules/ManageResidents.module.css";

const categories = ["AGRICULTURE", "EDUCATION", "HEALTH", "HOUSING", "EMPLOYMENT", "PENSION", "WOMEN", "STUDENT", "OTHER"];
const filters = { search: "", category: "", status: "" };
const blank = { name: "", category: "OTHER", description: "", benfits: "", required_documents: "", eligibility: "", official_website: "", video_id: "", start_date: "", end_date: "", is_active: false };
const errorText = err => {
  const data = err.response?.data;
  if (typeof data?.detail === "string") return data.detail;
  if (data && typeof data === "object") return Object.entries(data).map(([key, value]) => key + ": " + (Array.isArray(value) ? value.join(" ") : String(value))).join(" ");
  return "Unable to complete the request.";
};

export default function ManageSchemes() {
  const { user, IsAuthenticated } = useContext(AuthContext);
  if (!IsAuthenticated) return <Navigate to="/login/" replace />;
  if (user?.role !== "admin") return <Navigate to="/dashboard" replace />;
  return <SchemeDirectory />;
}

function SchemeDirectory() {
  const [draft, setDraft] = useState(filters);
  const [query, setQuery] = useState(filters);
  const [page, setPage] = useState(1);
  const [revision, refresh] = useState(0);
  const [result, setResult] = useState({ results: [], stats: {}, count: 0 });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    getSchemes({ ...query, page }).then(({ data }) => {
      if (current) setResult(data);
    }).catch(err => { if (current) setError(errorText(err)); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [query, page, revision]);

  function perform(action, message) {
    if (busy) return;
    setBusy(true); setActionError(""); setNotice("");
    return action()
      .then(() => {
        setSelected(null);
        setNotice(message);
        setPage(1);
        refresh(value => value + 1);
      })
      .catch(err => { setActionError(errorText(err)); })
      .finally(() => { setBusy(false); });
  }

  function save(payload) {
    return perform(() => selected.id ? patchScheme(selected.id, payload) : createScheme(payload), "Scheme saved successfully.");
  }

  return <main className={styles.page}>
    <header><h1>Government Scheme Management</h1><p>Create, review and publish welfare scheme information for residents.</p><button disabled={busy} onClick={() => { setSelected({ ...blank }); setActionError(""); setNotice(""); }}>+ Add scheme</button></header>
    <div className={styles.stats}>{["total", "active", "inactive"].map(key => <article key={key}><span>{key} schemes</span><strong>{result.stats?.[key] ?? "—"}</strong></article>)}</div>
    <form className={styles.filters} onSubmit={e => { e.preventDefault(); setQuery({ ...draft }); setPage(1); }}>
      <label>Search<input value={draft.search} onChange={e => setDraft({ ...draft, search: e.target.value })} placeholder="Search name or description" /></label>
      <label>Category<select value={draft.category} onChange={e => setDraft({ ...draft, category: e.target.value })}><option value="">All categories</option>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
      <label>Publication status<select value={draft.status} onChange={e => setDraft({ ...draft, status: e.target.value })}><option value="">All statuses</option><option value="active">Published</option><option value="inactive">Unpublished</option></select></label>
      <button type="submit">Apply filters</button><button type="button" onClick={() => { setDraft(filters); setQuery({ ...filters }); setPage(1); }}>Reset</button>
    </form>
    {actionError && <ScrollTarget targetKey={actionError}><p role="alert" className={styles.error}>{actionError}</p></ScrollTarget>}
    {notice && <ScrollTarget targetKey={notice}><p role="status" className={styles.success}>{notice}</p></ScrollTarget>}
    {selected && <ScrollTarget targetKey={selected.id ?? "new"} focus><SchemeEditor key={selected.id ?? "new"} scheme={selected} busy={busy} onSave={save} onClose={() => setSelected(null)} /></ScrollTarget>}
    <section className={styles.card} aria-busy={loading}>
      {loading ? <p role="status">Loading schemes…</p> : error ? <div role="alert"><p>{error}</p><button onClick={() => refresh(v => v + 1)}>Retry</button></div> : !result.results.length ? <p>No matching schemes.</p> :
      <div className={styles.tableWrap}><table role="table" aria-label="Schemes directory"><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Scheme</th><th scope="col" role="columnheader">Category</th><th scope="col" role="columnheader">Application period</th><th scope="col" role="columnheader">Status</th><th scope="col" role="columnheader">Actions</th></tr></thead><tbody role="rowgroup">
      {result.results.map(s => <tr role="row" key={s.id}><td role="cell" data-label="Scheme"><div className={styles.cellValue}><strong>{s.name}</strong></div></td><td role="cell" data-label="Category"><div className={styles.cellValue}>{s.category}</div></td><td role="cell" data-label="Application period"><div className={styles.cellValue}>{s.start_date ? new Date(s.start_date).toLocaleDateString("en-IN") : "—"} to {s.end_date ? new Date(s.end_date).toLocaleDateString("en-IN") : "—"}</div></td><td role="cell" data-label="Status"><div className={styles.cellValue}><span className={s.is_active ? styles.active : styles.inactive}>{s.is_active ? "Published" : "Unpublished"}</span></div></td><td role="cell" data-label="Actions"><div className={styles.rowActions}>
      <button disabled={busy} onClick={() => { setSelected(s); setActionError(""); setNotice(""); }}>Edit</button>{" "}
      <button disabled={busy} onClick={() => perform(() => patchScheme(s.id, { is_active: !s.is_active }), s.is_active ? "Scheme unpublished." : "Scheme published.")}>{s.is_active ? "Unpublish" : "Publish"}</button>{" "}
      <button disabled={busy} onClick={() => { if (window.confirm("Permanently delete this scheme?")) perform(() => deleteScheme(s.id), "Scheme deleted."); }}>Delete</button>{" "}
      {s.is_active ? <Link className={styles.publicButton} to={`/schemes/${s.id}`} target="_blank" rel="noopener noreferrer">View public page ↗</Link> : <span className={styles.publicDisabled} title="Publish this scheme to make its public page available">View public page (unpublished)</span>}</div></td></tr>)}
      </tbody></table></div>}
      {!loading && !error && <footer className={styles.actions}><span>{result.count} matching schemes · Page {page}</span><button disabled={!result.previous} onClick={() => setPage(v => v - 1)}>Previous</button><button disabled={!result.next} onClick={() => setPage(v => v + 1)}>Next</button></footer>}
    </section>
  </main>;
}

function localDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function SchemeEditor({ scheme, busy, onSave, onClose }) {
  const [form, setForm] = useState(() => ({ ...blank, ...Object.fromEntries(Object.keys(blank).map(key => [key, scheme[key] ?? blank[key]])), start_date: localDate(scheme.start_date), end_date: localDate(scheme.end_date) }));
  const change = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  function submit(e) {
    e.preventDefault();
    if (busy) return;
    onSave({ ...form, start_date: form.start_date ? new Date(form.start_date).toISOString() : null, end_date: form.end_date ? new Date(form.end_date).toISOString() : null });
  }
  return <form className={styles.card} onSubmit={submit}>
    <h2>{scheme.id ? "Edit scheme" : "Create scheme"}</h2><p>Verify eligibility, dates and links against the official source before publishing.</p>
    <fieldset disabled={busy} className={styles.editor}>
      <label>Name<input name="name" value={form.name} onChange={change} maxLength={100} required /></label>
      <label>Category<select name="category" value={form.category} onChange={change}>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
      {[["description","Description"],["benfits","Benefits"],["eligibility","Eligibility"],["required_documents","Required documents"]].map(([key,label]) => <label key={key}>{label}<textarea name={key} value={form[key]} onChange={change} rows={5} placeholder={key === "description" ? "" : "One item per line"} /></label>)}
      <label>Official website<input type="url" name="official_website" value={form.official_website} onChange={change} /></label>
      <label>YouTube video ID<input name="video_id" value={form.video_id} onChange={change} pattern="[A-Za-z0-9_-]{11}" maxLength={11} placeholder="11-character video ID" /></label>
      <label>Start date and time<input type="datetime-local" name="start_date" value={form.start_date} onChange={change} /></label>
      <label>End date and time<input type="datetime-local" name="end_date" value={form.end_date} onChange={change} /></label>
      <label className={styles.checkbox}><input type="checkbox" name="is_active" checked={form.is_active} onChange={change} /> Publish on public website</label>
      <div className={styles.actions}><button type="button" onClick={onClose}>Cancel</button><button type="submit">{busy ? "Saving…" : "Save scheme"}</button></div>
    </fieldset>
  </form>;
}
