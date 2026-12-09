import { useContext, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../../../context/AuthProvider";
import { getResidents, getResident, patchResident } from "../../services/residentManagement";
import ScrollTarget from "../../components/ScrollTarget";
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

  function open(id) {
    setDetailBusy(true);
    setDetailError("");
    setNotice("");
    return getResident(id)
      .then(({ data }) => {
        setSelected(data);
      })
      .catch(err => { setDetailError(errorText(err)); })
      .finally(() => { setDetailBusy(false); });
  }

  function save(payload) {
    if (!selected || detailBusy) return;
    if (payload.is_active === false && selected.is_active &&
        !window.confirm("Deactivate this resident and revoke their login token? Their grievances will be preserved.")) return;
    setDetailBusy(true);
    setDetailError("");
    setNotice("");
    return patchResident(selected.id, payload)
      .then(({ data }) => {
        setSelected(data);
        setNotice(data.is_active ? "Account activated." : "Account deactivated.");
        setPage(1);
        refresh(value => value + 1);
      })
      .catch(err => { setDetailError(errorText(err)); })
      .finally(() => { setDetailBusy(false); });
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
    {detailError && <ScrollTarget targetKey={detailError}><p role="alert" className={styles.error}>{detailError}</p></ScrollTarget>}
    {notice && <ScrollTarget targetKey={notice}><p role="status" className={styles.success}>{notice}</p></ScrollTarget>}
    {selected && <ScrollTarget targetKey={selected.id} focus><ResidentEditor key={selected.id + ":" + revision} resident={selected} busy={detailBusy} onSave={save} onClose={() => { setSelected(null); setDetailError(""); }} /></ScrollTarget>}
    <section className={styles.card} aria-busy={loading}>
      {loading ? <p role="status">Loading residents…</p> : error ? <div role="alert"><p>{error}</p><button onClick={() => refresh(value => value + 1)}>Retry</button></div> : !result.results.length ? <p>No matching residents.</p> :
      <div className={styles.tableWrap}><table role="table" aria-label="Residents directory"><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Resident</th><th scope="col" role="columnheader">Contact</th><th scope="col" role="columnheader">Ward</th><th scope="col" role="columnheader">Grievances</th><th scope="col" role="columnheader">Status</th><th scope="col" role="columnheader">Action</th></tr></thead><tbody role="rowgroup">
      {result.results.map(resident => <tr role="row" key={resident.id}><td role="cell" data-label="Resident"><div className={styles.cellValue}><strong>{resident.full_name}</strong><small>@{resident.username}</small></div></td><td role="cell" data-label="Contact"><div className={styles.cellValue}>{resident.phone}<small>{resident.email}</small></div></td><td role="cell" data-label="Ward"><div className={styles.cellValue}>{resident.ward_number ?? "—"}</div></td><td role="cell" data-label="Grievances"><div className={styles.cellValue}>{resident.grievance_count}</div></td><td role="cell" data-label="Status"><div className={styles.cellValue}><span className={resident.is_active ? styles.active : styles.inactive}>{resident.is_active ? "Active" : "Inactive"}</span></div></td><td role="cell" data-label="Action"><div className={styles.rowActions}><button disabled={detailBusy} onClick={() => open(resident.id)}>Manage</button></div></td></tr>)}
      </tbody></table></div>}
      {!loading && !error && <footer className={styles.actions}><span>{result.count} matching residents · Page {page}</span><button disabled={!result.previous} onClick={() => setPage(value => value - 1)}>Previous</button><button disabled={!result.next} onClick={() => setPage(value => value + 1)}>Next</button></footer>}
    </section>
  </main>;
}

function ResidentEditor({ resident, busy, onSave, onClose }) {
  const [active, setActive] = useState(resident.is_active);
  return <form className={styles.card} onSubmit={e => { e.preventDefault(); if (!busy && active !== resident.is_active) onSave({ is_active: active }); }}>
    <h2>Resident details</h2>
    <p>Personal information is read-only. Administrators can manage account access only.</p>
    <dl className={styles.readOnlyDetails}>
      <div><dt>Full name</dt><dd>{resident.full_name}</dd></div>
      <div><dt>Username</dt><dd>{resident.username}</dd></div>
      <div><dt>Email</dt><dd>{resident.email || "Not provided"}</dd></div>
      <div><dt>Phone</dt><dd>{resident.phone || "Not provided"}</dd></div>
      <div><dt>Ward</dt><dd>{resident.ward_number ?? "Not provided"}</dd></div>
      <div><dt>Registered</dt><dd>{new Date(resident.created_at).toLocaleDateString("en-IN")}</dd></div>
      <div><dt>Grievances</dt><dd>{resident.grievance_count}</dd></div>
      
    </dl>
    <fieldset disabled={busy} className={styles.editor}>
      <label className={styles.checkbox}><input type="checkbox" checked={active} onChange={e => setActive(e.target.checked)} /> Active account</label>
      <div className={styles.actions}><button type="button" onClick={onClose}>Close</button><button type="submit" disabled={active === resident.is_active}>{busy ? "Saving…" : "Save account status"}</button></div>
    </fieldset>
  </form>;
}

