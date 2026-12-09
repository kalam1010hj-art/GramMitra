import { useContext, useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { AuthContext } from "../../../context/AuthProvider";
import ScrollTarget from "../../components/ScrollTarget";
import { getNotices, createNotice, patchNotice, deleteNotice } from "../../services/noticeManagement";
import styles from "../../modules/ManageResidents.module.css";

const initial = { search: "", important: "", ticker: "" };
const blank = { title: "", description: "", is_important: false, display_it: false };
function errorText(err) {
  const data = err.response?.data;
  if (typeof data?.detail === "string") return data.detail;
  if (data && typeof data === "object") return Object.entries(data).map(([key, value]) => key + ": " + (Array.isArray(value) ? value.join(" ") : String(value))).join(" ");
  return "Unable to complete the request.";
}

export default function ManageNotices() {
  const { user, IsAuthenticated } = useContext(AuthContext);
  if (!IsAuthenticated) return <Navigate to="/login/" replace />;
  if (user?.role !== "admin") return <Navigate to="/dashboard" replace />;
  return <NoticeDirectory />;
}

function NoticeDirectory() {
  const [draft, setDraft] = useState(initial);
  const [query, setQuery] = useState(initial);
  const [page, setPage] = useState(1);
  const [revision, refresh] = useState(0);
  const [result, setResult] = useState({ results: [], stats: {}, count: 0 });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [message, setMessage] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    getNotices({ ...query, page }).then(({ data }) => {
      if (current) setResult(data);
    }).catch(err => { if (current) setError(errorText(err)); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [query, page, revision]);

  function open(notice) {
    setSelected(notice);
    setActionError("");
    setMessage("");
  }

  function perform(action, text) {
    if (busy) return;
    setBusy(true);
    setActionError("");
    setMessage("");
    return action()
      .then(() => {
        setSelected(null);
        setMessage(text);
        setPage(1);
        refresh(v => v + 1);
      })
      .catch(err => { setActionError(errorText(err)); })
      .finally(() => { setBusy(false); });
  }

  function save(form, file, remove) {
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, String(value)));
    if (file) data.append("attachment", file);
    else if (remove) data.append("attachment", "");
    return perform(() => selected.id ? patchNotice(selected.id, data) : createNotice(data),
      selected.id ? "Notice updated." : "Notice published.");
  }

  return <main className={styles.page}>
    <header><h1>Notice Management</h1><p>Publish village announcements, important alerts and homepage ticker messages.</p><button disabled={busy} onClick={() => open({ ...blank })}>+ Add notice</button></header>
    <div className={styles.stats}>
      {[["total","Total notices"],["important","Important notices"],["ticker","On homepage ticker"]].map(([key,label]) => <article key={key}><span>{label}</span><strong>{result.stats?.[key] ?? "—"}</strong></article>)}
    </div>
    <form className={styles.filters} onSubmit={e => { e.preventDefault(); setQuery({ ...draft }); setPage(1); }}>
      <label>Search<input value={draft.search} onChange={e => setDraft({ ...draft, search: e.target.value })} placeholder="Search title or description" /></label>
      <label>Importance<select value={draft.important} onChange={e => setDraft({ ...draft, important: e.target.value })}><option value="">All notices</option><option value="true">Important</option><option value="false">Normal</option></select></label>
      <label>Homepage ticker<select value={draft.ticker} onChange={e => setDraft({ ...draft, ticker: e.target.value })}><option value="">All notices</option><option value="true">Shown</option><option value="false">Hidden</option></select></label>
      <button type="submit">Apply filters</button><button type="button" onClick={() => { setDraft(initial); setQuery({ ...initial }); setPage(1); }}>Reset</button>
    </form>
    {actionError && <ScrollTarget targetKey={actionError}><p role="alert" className={styles.error}>{actionError}</p></ScrollTarget>}
    {message && <ScrollTarget targetKey={message}><p role="status" className={styles.success}>{message}</p></ScrollTarget>}
    {selected && <ScrollTarget targetKey={selected.id ?? "new"} focus><NoticeEditor key={selected.id ?? "new"} notice={selected} busy={busy} onSave={save} onClose={() => setSelected(null)} /></ScrollTarget>}
    <section className={styles.card} aria-busy={loading}>
      {loading ? <p role="status">Loading notices…</p> : error ? <div role="alert"><p>{error}</p><button onClick={() => refresh(v => v + 1)}>Retry</button></div> : !result.results.length ? <p>No matching notices.</p> :
      <div className={styles.tableWrap}><table role="table" aria-label="Notices directory"><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Notice</th><th scope="col" role="columnheader">Published</th><th scope="col" role="columnheader">Importance</th><th scope="col" role="columnheader">Ticker</th><th scope="col" role="columnheader">Attachment</th><th scope="col" role="columnheader">Actions</th></tr></thead><tbody role="rowgroup">
      {result.results.map(n => <tr role="row" key={n.id}><td role="cell" data-label="Notice"><div className={styles.cellValue}><strong>{n.title}</strong></div></td><td role="cell" data-label="Published"><div className={styles.cellValue}>{new Date(n.published_at).toLocaleDateString("en-IN")}</div></td><td role="cell" data-label="Importance"><div className={styles.cellValue}><span className={n.is_important ? styles.inactive : styles.active}>{n.is_important ? "Important" : "Normal"}</span></div></td><td role="cell" data-label="Ticker"><div className={styles.cellValue}>{n.display_it ? "Shown" : "Hidden"}</div></td><td role="cell" data-label="Attachment"><div className={styles.cellValue}>{n.attachment ? <a className={styles.attachmentButton} href={n.attachment} target="_blank" rel="noopener noreferrer">View file ↗</a> : "—"}</div></td><td role="cell" data-label="Actions"><div className={styles.rowActions}>
        <button disabled={busy} onClick={() => open(n)}>Edit</button>{" "}
        <button disabled={busy} onClick={() => perform(() => patchNotice(n.id, { is_important: !n.is_important }), "Importance updated.")}>{n.is_important ? "Mark normal" : "Mark important"}</button>{" "}
        <button disabled={busy} onClick={() => perform(() => patchNotice(n.id, { display_it: !n.display_it }), "Ticker updated.")}>{n.display_it ? "Hide from ticker" : "Show on ticker"}</button>{" "}
        <button disabled={busy} onClick={() => { if (window.confirm("Permanently delete this public notice?")) perform(() => deleteNotice(n.id), "Notice deleted."); }}>Delete</button>{" "}
        <Link className={styles.publicButton} to={`/notices/${n.id}`} target="_blank" rel="noopener noreferrer">View public page ↗</Link>
      </div></td></tr>)}
      </tbody></table></div>}
      {!loading && !error && <footer className={styles.actions}><span>{result.count} matching notices · Page {page}</span><button disabled={!result.previous} onClick={() => setPage(v => v - 1)}>Previous</button><button disabled={!result.next} onClick={() => setPage(v => v + 1)}>Next</button></footer>}
    </section>
  </main>;
}

function NoticeEditor({ notice, busy, onSave, onClose }) {
  const [form, setForm] = useState({ title: notice.title, description: notice.description, is_important: notice.is_important, display_it: notice.display_it });
  const [file, setFile] = useState(null);
  const [remove, setRemove] = useState(false);
  const [error, setError] = useState("");
  const change = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  function submit(e) {
    e.preventDefault();
    if (busy) return;
    if (!form.title.trim() || !form.description.trim()) { setError("Title and description are required."); return; }
    if (file && (file.size > 10 * 1024 * 1024 || !/\.(pdf|png|jpe?g)$/i.test(file.name))) { setError("Choose a PDF, PNG or JPEG up to 10 MB."); return; }
    setError("");
    onSave({ ...form, title: form.title.trim(), description: form.description.trim() }, file, remove);
  }
  return <form className={styles.card} onSubmit={submit}>
    <h2>{notice.id ? "Edit notice" : "Create notice"}</h2>
    <p>Saving a new notice publishes it immediately on the public notice board. Ticker visibility is independent.</p>
    <fieldset disabled={busy} className={styles.editor}>
      <label>Title<input name="title" value={form.title} onChange={change} required maxLength={250} /></label>
      <label>Description<textarea name="description" value={form.description} onChange={change} required rows={7} /></label>
      <label>Attachment (optional, PDF / PNG / JPEG, up to 10 MB)<input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={e => { setFile(e.target.files[0] ?? null); setRemove(false); setError(""); }} /></label>
      {notice.attachment && <div className={styles.attachmentPanel}><span className={styles.attachmentTitle}>Current attachment</span><a className={styles.attachmentButton} href={notice.attachment} target="_blank" rel="noopener noreferrer">View current attachment ↗</a><label className={styles.checkbox}><input type="checkbox" checked={remove} disabled={!!file} onChange={e => setRemove(e.target.checked)} /> Remove existing attachment</label></div>}
      <label className={styles.checkbox}><input type="checkbox" name="is_important" checked={form.is_important} onChange={change} /> Mark as important</label>
      <label className={styles.checkbox}><input type="checkbox" name="display_it" checked={form.display_it} onChange={change} /> Show on homepage ticker</label>
      {error && <ScrollTarget targetKey={error}><p className={styles.error} role="alert">{error}</p></ScrollTarget>}
      <div className={styles.actions}><button type="button" onClick={onClose}>Cancel</button><button type="submit">{busy ? "Saving…" : notice.id ? "Save changes" : "Publish notice"}</button></div>
    </fieldset>
  </form>;
}
