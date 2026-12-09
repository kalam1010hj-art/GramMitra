import { useContext, useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { AuthContext } from "../../../context/AuthProvider";
import ScrollTarget from "../../components/ScrollTarget";
import { getUtilities, createUtility, patchUtility, deleteUtility, createSchedule, patchSchedule, deleteSchedule } from "../../services/utilityManagement";
import styles from "../../modules/ManageResidents.module.css";
import utilityStyles from "../../modules/ManageUtilities.module.css";

const types = { WATER: "Water supply", ELECTRICITY: "Electricity", GARBAGE: "Garbage collection", OTHER: "Other" };
const filters = { search: "", type: "", status: "" };
const emptyUtility = { name: "", utility_type: "WATER", description: "", is_active: true };

// Convert DRF field errors into a message that users can understand.
function errorText(err) {
  const data = err.response?.data;
  if (typeof data?.detail === "string") return data.detail;
  if (data && typeof data === "object") return Object.entries(data).map(([key, value]) => key + ": " + (Array.isArray(value) ? value.join(" ") : String(value))).join(" ");
  return "Unable to complete the request. Please try again.";
}

// Protect the management route in React; the backend independently checks permissions.
export default function ManageUtilities() {
  const { user, IsAuthenticated } = useContext(AuthContext);
  if (!IsAuthenticated) return <Navigate to="/login/" replace />;
  if (user?.role !== "admin") return <Navigate to="/dashboard" replace />;
  return <UtilityDirectory />;
}

function UtilityDirectory() {
  const [draft, setDraft] = useState(filters);
  const [query, setQuery] = useState(filters);
  const [page, setPage] = useState(1);
  const [revision, refresh] = useState(0);
  const [result, setResult] = useState({ results: [], stats: {}, count: 0 });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [message, setMessage] = useState("");
  const [editor, setEditor] = useState(null);

  // Fetch on filter, page or refresh changes. Ignore old responses after cleanup.
  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    getUtilities({ ...query, page })
      .then(({ data }) => { if (current) setResult(data); })
      .catch(err => { if (current) setError(errorText(err)); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [query, page, revision]);

  // Opening a form clears old messages and ScrollTarget reveals it after rendering.
  function open(kind, item) {
    setEditor({ kind, item, opening: Date.now() });
    setActionError("");
    setMessage("");
  }

  // All writes share loading, error and success handling using promise chains.
  function perform(action, text) {
    if (busy) return;
    setBusy(true);
    setActionError("");
    setMessage("");
    return Promise.resolve().then(action)
      .then(() => {
        setEditor(null);
        setMessage(text);
        setPage(1);
        refresh(v => v + 1);
      })
      .catch(err => setActionError(errorText(err)))
      .finally(() => setBusy(false));
  }

  // Select the correct endpoint based on the form and whether an ID already exists.
  function save(payload) {
    const { kind, item } = editor;
    if (kind === "utility") {
      return perform(() => item.id ? patchUtility(item.id, payload) : createUtility(payload), "Utility saved.");
    }
    return perform(() => item.id ? patchSchedule(item.id, payload) : createSchedule(payload), "Schedule saved.");
  }

  return <main className={styles.page}>
    <header><h1>Utility Management</h1><p>Manage village services and their recurring daily timings.</p><button disabled={busy} onClick={() => open("utility", { ...emptyUtility })}>+ Add utility</button>{" "}<Link className={styles.publicButton} to="/" target="_blank" rel="noopener noreferrer">View public homepage ↗</Link></header>
    <div className={utilityStyles.stats}>
      {[["total","Total utilities"],["active","Active utilities"],["inactive","Inactive utilities"],["schedules","Schedules"]].map(([key,label]) => <article key={key}><span>{label}</span><strong>{result.stats?.[key] ?? "—"}</strong></article>)}
    </div>
    <form className={styles.filters} onSubmit={e => { e.preventDefault(); setQuery({ ...draft }); setPage(1); }}>
      <label>Search<input value={draft.search} onChange={e => setDraft({ ...draft, search: e.target.value })} placeholder="Search utilities" /></label>
      <label>Type<select value={draft.type} onChange={e => setDraft({ ...draft, type: e.target.value })}><option value="">All types</option>{Object.entries(types).map(([key,label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      <label>Status<select value={draft.status} onChange={e => setDraft({ ...draft, status: e.target.value })}><option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
      <button type="submit">Apply filters</button><button type="button" onClick={() => { setDraft(filters); setQuery({ ...filters }); setPage(1); }}>Reset</button>
    </form>
    {actionError && <ScrollTarget targetKey={actionError}><p role="alert" className={styles.error}>{actionError}</p></ScrollTarget>}
    {message && <ScrollTarget targetKey={message}><p role="status" className={styles.success}>{message}</p></ScrollTarget>}
    {editor && <ScrollTarget targetKey={editor} focus>
      {editor.kind === "utility" ? <UtilityEditor key={editor.item.id ?? "new"} item={editor.item} busy={busy} onSave={save} onClose={() => setEditor(null)} /> :
      <ScheduleEditor key={editor.opening} item={editor.item} busy={busy} onSave={save} onClose={() => setEditor(null)} />}
    </ScrollTarget>}
    <section aria-busy={loading} className={utilityStyles.list}>
      {loading ? <p role="status">Loading utilities…</p> : error ? <div role="alert" className={styles.card}><p>{error}</p><button onClick={() => refresh(v => v + 1)}>Retry</button></div> : !result.results.length ? <p className={styles.card}>No matching utilities.</p> :
      result.results.map(u => <article key={u.id} className={styles.card}>
        <div className={utilityStyles.heading}><div><h2>{u.name}</h2><p>{types[u.utility_type]} · {u.description || "No description"}</p></div><span className={u.is_active ? styles.active : styles.inactive}>{u.is_active ? "Active" : "Inactive"}</span></div>
        <div className={utilityStyles.buttons}>
          <button disabled={busy} onClick={() => open("utility", u)}>Edit utility</button>
          <button disabled={busy} onClick={() => perform(() => patchUtility(u.id, { is_active: !u.is_active }), "Utility status updated.")}>{u.is_active ? "Deactivate" : "Activate"}</button>
          <button disabled={busy} onClick={() => open("schedule", { utility: u.id, utilityName: u.name, start_time: "", end_time: "", description: "", is_active: true })}>+ Add schedule</button>
          <button disabled={busy} onClick={() => { if (window.confirm("Delete this utility and ALL its schedules permanently?")) perform(() => deleteUtility(u.id), "Utility deleted."); }}>Delete utility</button>
        </div>
        <h3>Daily schedules ({u.schedules.length})</h3>
        {!u.schedules.length && <p>No schedules configured.</p>}
        <div className={utilityStyles.schedules}>{u.schedules.map(s => <div key={s.id} className={utilityStyles.schedule}>
          <strong>{s.start_time.slice(0, 5)} – {s.end_time.slice(0, 5)}{s.end_time < s.start_time ? " (next day)" : ""}</strong>
          <span className={s.is_active ? styles.active : styles.inactive}>{s.is_active ? "Active" : "Inactive"}</span>
          <p>{s.description || "No description"}</p>
          <div className={utilityStyles.buttons}>
            <button disabled={busy} onClick={() => open("schedule", { ...s, utilityName: u.name })}>Edit</button>
            <button disabled={busy} onClick={() => perform(() => patchSchedule(s.id, { is_active: !s.is_active }), "Schedule status updated.")}>{s.is_active ? "Deactivate" : "Activate"}</button>
            <button disabled={busy} onClick={() => { if (window.confirm("Delete this schedule?")) perform(() => deleteSchedule(s.id), "Schedule deleted."); }}>Delete</button>
          </div>
        </div>)}</div>
      </article>)}
      {!loading && !error && <footer className={styles.actions}><span>{result.count} matching utilities · Page {page}</span><button disabled={!result.previous} onClick={() => setPage(v => v - 1)}>Previous</button><button disabled={!result.next} onClick={() => setPage(v => v + 1)}>Next</button></footer>}
    </section>
  </main>;
}

// The utility form controls only utility fields, not nested schedules.
function UtilityEditor({ item, busy, onSave, onClose }) {
  const [form, setForm] = useState({ name: item.name, utility_type: item.utility_type, description: item.description, is_active: item.is_active });
  const change = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  return <form className={styles.card} onSubmit={e => { e.preventDefault(); if (!busy) onSave({ ...form, name: form.name.trim() }); }}>
    <h2>{item.id ? "Edit utility" : "Add utility"}</h2>
    <fieldset className={styles.editor} disabled={busy}>
      <label>Name<input name="name" value={form.name} onChange={change} required maxLength={100} /></label>
      <label>Utility type<select name="utility_type" value={form.utility_type} onChange={change}>{Object.entries(types).map(([key,label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      <label>Description<textarea name="description" value={form.description} onChange={change} rows={4} /></label>
      <label className={styles.checkbox}><input type="checkbox" name="is_active" checked={form.is_active} onChange={change} /> Visible on public website</label>
      <div className={styles.actions}><button type="button" onClick={onClose}>Cancel</button><button type="submit">{busy ? "Saving…" : "Save utility"}</button></div>
    </fieldset>
  </form>;
}

// Schedules recur daily because the existing database model has no day field.
function ScheduleEditor({ item, busy, onSave, onClose }) {
  const [form, setForm] = useState({ utility: Number(item.utility), start_time: (item.start_time ?? "").slice(0,5), end_time: (item.end_time ?? "").slice(0,5), description: item.description ?? "", is_active: item.is_active ?? true });
  const [error, setError] = useState("");
  const change = e => { setError(""); setForm(prev => ({ ...prev, [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value })); };
  function submit(e) {
    e.preventDefault();
    if (busy) return;
    if (form.start_time === form.end_time) { setError("Start and end times must differ."); return; }
    // Send a numeric parent ID and canonical HH:MM:SS times to DRF.
    if (!Number.isSafeInteger(form.utility) || form.utility <= 0) { setError("Choose a valid utility."); return; }
    onSave({ ...form, start_time: form.start_time + ":00", end_time: form.end_time + ":00" });
  }
  return <form className={styles.card} onSubmit={submit}>
    <h2>{item.id ? "Edit schedule" : "Add schedule"}</h2><p>{item.utilityName} · Daily timing. An earlier end time means the next day.</p>
    <fieldset className={styles.editor} disabled={busy}>
      <label>Start time<input type="time" name="start_time" value={form.start_time} onChange={change} required /></label>
      <label>End time<input type="time" name="end_time" value={form.end_time} onChange={change} required /></label>
      <label>Description<textarea name="description" value={form.description} onChange={change} maxLength={255} rows={3} /></label>
      <label className={styles.checkbox}><input type="checkbox" name="is_active" checked={form.is_active} onChange={change} /> Active schedule</label>
      {error && <ScrollTarget targetKey={error}><p role="alert" className={styles.error}>{error}</p></ScrollTarget>}
      <div className={styles.actions}><button type="button" onClick={onClose}>Cancel</button><button type="submit">{busy ? "Saving…" : "Save schedule"}</button></div>
    </fieldset>
  </form>;
}
