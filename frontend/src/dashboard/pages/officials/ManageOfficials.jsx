import { useContext, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../../../context/AuthProvider";
import { getOfficials, getOfficial, patchOfficial, createOfficial } from "../../services/officialManagement";
import ScrollTarget from "../../components/ScrollTarget";
import styles from "../../modules/ManageResidents.module.css";

const initial = { search: "", status: "", ward: "" };
const errorText = error => {
  const data = error.response?.data;
  if (typeof data?.detail === "string") return data.detail;
  if (data && typeof data === "object") return Object.entries(data).map(([key, value]) => key + ": " + (Array.isArray(value) ? value.join(" ") : String(value))).join(" ");
  return "Unable to complete the request. Please try again.";
};

export default function ManageOfficials() {
  const { user, IsAuthenticated } = useContext(AuthContext);
  if (!IsAuthenticated) return <Navigate to="/login/" replace />;
  if (user?.role !== "admin") return <Navigate to="/dashboard" replace />;
  return <OfficialDirectory />;
}

function OfficialDirectory() {
  const [draft, setDraft] = useState(initial);
  const [query, setQuery] = useState(initial);
  const [page, setPage] = useState(1);
  const [revision, refresh] = useState(0);
  const [result, setResult] = useState({ results: [], stats: {}, count: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [creating, setCreating] = useState(false);
  const [detailBusy, setDetailBusy] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    getOfficials({ ...query, page }).then(({ data }) => {
      if (current) setResult(data);
    }).catch(err => { if (current) setError(errorText(err)); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [query, page, revision]);

  function open(id) {
    setCreating(false);
    setDetailBusy(true);
    setDetailError("");
    setNotice("");
    return getOfficial(id)
      .then(({ data }) => {
        setSelected(data);
      })
      .catch(err => { setDetailError(errorText(err)); })
      .finally(() => { setDetailBusy(false); });
  }

  function save(payload) {
    if (!selected || detailBusy) return;
    if (payload.is_active === false && selected.is_active &&
        !window.confirm("Deactivate this official and revoke their login token? Open grievances must be reassigned or resolved first.")) return;
    setDetailBusy(true);
    setDetailError("");
    setNotice("");
    return patchOfficial(selected.id, payload)
      .then(({ data }) => {
        setSelected(data);
        setNotice(data.is_active ? "Account activated." : "Account deactivated.");
        setPage(1);
        refresh(value => value + 1);
      })
      .catch(err => { setDetailError(errorText(err)); })
      .finally(() => { setDetailBusy(false); });
  }

  function create(payload) {
    if (detailBusy) return;
    setDetailBusy(true);
    setDetailError("");
    setNotice("");
    return createOfficial(payload)
      .then(() => {
        setCreating(false);
        setNotice("Official account created.");
        setPage(1);
        refresh(value => value + 1);
      })
      .catch(err => { setDetailError(errorText(err)); })
      .finally(() => { setDetailBusy(false); });
  }

  return <main className={styles.page}>
    <header><h1>Manage Officials</h1><p>Review official accounts, ward assignments and grievance workload.</p><button disabled={detailBusy} onClick={() => { setSelected(null); setCreating(true); setDetailError(""); setNotice(""); }}>Add official</button></header>
    <div className={styles.stats}>
      {["total", "active", "inactive"].map(key => <article key={key}><span>{key} officials</span><strong>{result.stats?.[key] ?? "—"}</strong></article>)}
    </div>
    <form className={styles.filters} onSubmit={event => { event.preventDefault(); setPage(1); setQuery({ ...draft }); }}>
      <label>Search<input value={draft.search} onChange={e => setDraft({ ...draft, search: e.target.value })} placeholder="Name, username, phone or email" /></label>
      <label>Status<select value={draft.status} onChange={e => setDraft({ ...draft, status: e.target.value })}><option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
      <label>Ward<input type="number" min="0" max="999999999" value={draft.ward} onChange={e => setDraft({ ...draft, ward: e.target.value })} /></label>
      <button type="submit">Apply filters</button><button type="button" onClick={() => { setDraft(initial); setQuery({ ...initial }); setPage(1); }}>Reset</button>
    </form>
    {detailError && <ScrollTarget targetKey={detailError}><p role="alert" className={styles.error}>{detailError}</p></ScrollTarget>}
    {notice && <ScrollTarget targetKey={notice}><p role="status" className={styles.success}>{notice}</p></ScrollTarget>}
    {creating && <ScrollTarget focus><CreateOfficialForm busy={detailBusy} onSave={create} onClose={() => setCreating(false)} /></ScrollTarget>}
    {selected && <ScrollTarget targetKey={selected.id} focus><OfficialEditor key={selected.id + ":" + revision} official={selected} busy={detailBusy} onSave={save} onClose={() => { setSelected(null); setDetailError(""); }} /></ScrollTarget>}
    <section className={styles.card} aria-busy={loading}>
      {loading ? <p role="status">Loading officials…</p> : error ? <div role="alert"><p>{error}</p><button onClick={() => refresh(value => value + 1)}>Retry</button></div> : !result.results.length ? <p>No matching officials.</p> :
      <div className={styles.tableWrap}><table role="table" aria-label="Officials directory"><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Official</th><th scope="col" role="columnheader">Contact</th><th scope="col" role="columnheader">Ward</th><th scope="col" role="columnheader">Assigned</th><th scope="col" role="columnheader">Open</th><th scope="col" role="columnheader">Resolved</th><th scope="col" role="columnheader">Status</th><th scope="col" role="columnheader">Action</th></tr></thead><tbody role="rowgroup">
      {result.results.map(official => <tr role="row" key={official.id}><td role="cell" data-label="Official"><div className={styles.cellValue}><strong>{official.full_name}</strong><small>@{official.username}</small></div></td><td role="cell" data-label="Contact"><div className={styles.cellValue}>{official.phone}<small>{official.email}</small></div></td><td role="cell" data-label="Ward"><div className={styles.cellValue}>{official.ward_number ?? "—"}</div></td><td role="cell" data-label="Assigned"><div className={styles.cellValue}>{official.grievance_count}</div></td><td role="cell" data-label="Open"><div className={styles.cellValue}>{official.pending_count + official.in_progress_count}</div></td><td role="cell" data-label="Resolved"><div className={styles.cellValue}>{official.resolved_count}</div></td><td role="cell" data-label="Status"><div className={styles.cellValue}><span className={official.is_active ? styles.active : styles.inactive}>{official.is_active ? "Active" : "Inactive"}</span></div></td><td role="cell" data-label="Action"><div className={styles.rowActions}><button disabled={detailBusy} onClick={() => open(official.id)}>Manage</button></div></td></tr>)}
      </tbody></table></div>}
      {!loading && !error && <footer className={styles.actions}><span>{result.count} matching officials · Page {page}</span><button disabled={!result.previous} onClick={() => setPage(value => value - 1)}>Previous</button><button disabled={!result.next} onClick={() => setPage(value => value + 1)}>Next</button></footer>}
    </section>
  </main>;
}

function OfficialEditor({ official, busy, onSave, onClose }) {
  const [active, setActive] = useState(official.is_active);
  return <form className={styles.card} onSubmit={e => { e.preventDefault(); if (!busy && active !== official.is_active) onSave({ is_active: active }); }}>
    <h2>Official details</h2>
    <p>Personal information is read-only. Administrators can manage account access only.</p>
    <dl className={styles.readOnlyDetails}>
      <div><dt>Full name</dt><dd>{official.full_name}</dd></div>
      <div><dt>Username</dt><dd>{official.username}</dd></div>
      <div><dt>Email</dt><dd>{official.email || "Not provided"}</dd></div>
      <div><dt>Phone</dt><dd>{official.phone || "Not provided"}</dd></div>
      <div><dt>Ward</dt><dd>{official.ward_number ?? "Not provided"}</dd></div>
      <div><dt>Registered</dt><dd>{new Date(official.created_at).toLocaleDateString("en-IN")}</dd></div>
      <div><dt>Assigned grievances</dt><dd>{official.grievance_count}</dd></div>
      <div><dt>Open / resolved / rejected</dt><dd>{official.pending_count + official.in_progress_count} / {official.resolved_count} / {official.rejected_count}</dd></div>
    </dl>
    <fieldset disabled={busy} className={styles.editor}>
      <label className={styles.checkbox}><input type="checkbox" checked={active} onChange={e => setActive(e.target.checked)} /> Active account</label>
      <div className={styles.actions}><button type="button" onClick={onClose}>Close</button><button type="submit" disabled={active === official.is_active}>{busy ? "Saving…" : "Save account status"}</button></div>
    </fieldset>
  </form>;
}

function CreateOfficialForm({ busy, onSave, onClose }) {
  const [form, setForm] = useState({ username: "", full_name: "", email: "", phone: "", ward_number: "", password: "", confirm_password: "" });
  const change = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  const [error, setError] = useState("");
  function submit(e) {
    e.preventDefault();
    if (busy) return;
    if (form.password !== form.confirm_password) { setError("Passwords do not match."); return; }
    setError("");
    onSave({ ...form, ward_number: form.ward_number === "" ? null : Number(form.ward_number) });
  }
  return <form className={styles.card} onSubmit={submit}>
    <h2>Create official account</h2><p>Set an initial password and share it securely with the official.</p>
    <fieldset disabled={busy} className={styles.editor}>
      <label>Username<input name="username" value={form.username} onChange={change} required maxLength={20} autoComplete="off" /></label>
      <label>Full name<input name="full_name" value={form.full_name} onChange={change} required maxLength={150} /></label>
      <label>Email<input name="email" type="email" value={form.email} onChange={change} required /></label>
      <label>Phone<input name="phone" value={form.phone} onChange={change} required maxLength={15} /></label>
      <label>Ward<input name="ward_number" type="number" min="0" max="999999999" value={form.ward_number} onChange={change} /></label>
      <label>Initial password<input name="password" type="password" autoComplete="new-password" minLength={8} value={form.password} onChange={change} required /></label>
      <label>Confirm password<input name="confirm_password" type="password" autoComplete="new-password" value={form.confirm_password} onChange={change} required /></label>
      {error && <ScrollTarget targetKey={error}><p role="alert" className={styles.error}>{error}</p></ScrollTarget>}
      <div className={styles.actions}><button type="button" onClick={onClose}>Cancel</button><button type="submit">{busy ? "Creating…" : "Create official"}</button></div>
    </fieldset>
  </form>;
}
