import ScrollTarget from "./ScrollTarget";
import { useState } from "react";
import styles from "../modules/GrievanceEditForm.module.css";

const categories = ["WATER", "ELECTRICITY", "ROAD", "DRAINAGE", "SANITATION", "STREET_LIGHT", "OTHER"];

export default function GrievanceEditForm({ grievance, onSave, onCancel, busy }) {
  const [form, setForm] = useState({
    title: grievance.title,
    description: grievance.description,
    category: grievance.category,
    location: grievance.location ?? "",
  });
  const [error, setError] = useState("");
  function change(event) {
    const { name, value } = event.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setError("");
  }
  function submit(event) {
    event.preventDefault();
    if (busy) return;
    if (!form.title.trim() || !form.description.trim()) {
      setError("Title and description are required.");
      return;
    }
    onSave({ ...form, title: form.title.trim(), description: form.description.trim(), location: form.location.trim() });
  }
  return (
    <form className={styles.card} onSubmit={submit}>
      <h2>Edit complaint details</h2>
      <p>Status changes must be recorded through the progress update form.</p>
      <fieldset disabled={busy}>
        <label>Title<input name="title" value={form.title} onChange={change} required maxLength={200} /></label>
        <label>Description<textarea name="description" value={form.description} onChange={change} required rows={5} /></label>
        <label>Category<select name="category" value={form.category} onChange={change} required>
          {categories.map(value => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}
        </select></label>
        <label>Location<input name="location" value={form.location} onChange={change} maxLength={255} /></label>
        {error && <ScrollTarget targetKey={error}><p role="alert">{error}</p></ScrollTarget>}
        <div className={styles.actions}>
          <button type="button" onClick={onCancel}>Cancel</button>
          <button type="submit">{busy ? "Saving..." : "Save details"}</button>
        </div>
      </fieldset>
    </form>
  );
}
