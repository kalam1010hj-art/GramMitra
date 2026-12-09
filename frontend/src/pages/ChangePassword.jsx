import { useContext, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { LockKeyhole } from "lucide-react";
import { AuthContext } from "../context/AuthProvider";
import { changePassword } from "../services/myAccount";
import ScrollTarget from "../dashboard/components/ScrollTarget";
import styles from "../modules/MyAccount.module.css";

// Show Django field-level validation messages without exposing password values.
function errorText(err) {
  const data = err.response?.data;
  if (typeof data?.detail === "string") return data.detail;
  return data && typeof data === "object" ? Object.values(data).flat().join(" ") : "Unable to change password. Please try again.";
}

export default function ChangePassword() {
  const { IsAuthenticated, LogoutUser } = useContext(AuthContext);
  const [form, setForm] = useState({ current_password:"", new_password:"", confirm_password:"" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  // After success, show the confirmation even though the user is signed out.
  if (done) return <main className={styles.page}><ScrollTarget focus><section className={styles.passwordCard}><h1>Password changed</h1><p>Your previous login token has been revoked. Sign in with your new password.</p><Link className={styles.primary} to="/login/">Sign in again</Link></section></ScrollTarget></main>;
  if (!IsAuthenticated) return <Navigate to="/login/" replace />;

  function change(e) {
    setError("");
    setForm(prev=>({...prev,[e.target.name]:e.target.value}));
  }

  // Client-side confirmation is convenient; backend checks are authoritative.
  function submit(e) {
    e.preventDefault();
    if (busy) return;
    if (form.new_password !== form.confirm_password) { setError("Passwords do not match."); return; }
    setBusy(true);setError("");
    changePassword(form)
      .then(()=>{setForm({current_password:"",new_password:"",confirm_password:""});setDone(true);LogoutUser();})
      .catch(err=>setError(errorText(err)))
      .finally(()=>setBusy(false));
  }

  return <main className={styles.page}><form className={styles.passwordCard} onSubmit={submit}><Link to="/profile">← My profile</Link><LockKeyhole size={28}/><h1>Change password</h1><p>Choose a strong password of at least eight characters.</p>
    <fieldset disabled={busy}>
      <label>Current password<input name="current_password" type="password" autoComplete="current-password" value={form.current_password} onChange={change} required maxLength={200}/></label>
      <label>New password<input name="new_password" type="password" autoComplete="new-password" value={form.new_password} onChange={change} required minLength={8} maxLength={200}/></label>
      <label>Confirm new password<input name="confirm_password" type="password" autoComplete="new-password" value={form.confirm_password} onChange={change} required maxLength={200}/></label>
      {error && <ScrollTarget targetKey={error}><p role="alert" className={styles.error}>{error}</p></ScrollTarget>}
      <button className={styles.primary} type="submit">{busy?"Changing password…":"Change password"}</button>
    </fieldset>
  </form></main>;
}
