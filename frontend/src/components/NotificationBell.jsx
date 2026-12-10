import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Bell } from "lucide-react";
import { getNotices } from "../services/notices";
import styles from "../modules/NotificationBell.module.css";

function storedIds(key) {
  try {
    const ids = JSON.parse(localStorage.getItem(key));
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

export default function NotificationBell({ account }) {
  const key = "grammitra:read-notices:" + account;
  const { pathname } = useLocation();
  const [read, setRead] = useState(() => storedIds(key));
  const [notices, setNotices] = useState(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);

  useEffect(() => {
    let active = true;
    let pending = false;
    async function refresh() {
      if (pending || document.hidden) return;
      pending = true;
      try {
        const { data } = await getNotices();
        const items = Array.isArray(data) ? data : data.results;
        if (!Array.isArray(items)) throw new Error("Invalid notice list");
        if (active) {
          setNotices(items);
          setError(false);
        }
      } catch {
        if (active) setError(true);
      } finally {
        pending = false;
      }
    }
    refresh();
    const timer = window.setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [retry]);

  useEffect(() => {
    setOpen(false);
    const id = pathname.match(/^\/notices\/(\d+)\/?$/)?.[1];
    if (id) setRead(previous => previous.includes(id) ? previous : [...previous, id]);
  }, [pathname]);

  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(read)); } catch { /* Session-only when storage is unavailable. */ }
  }, [key, read]);

  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    function escape(event) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const unread = (notices ?? []).filter(notice => !read.includes(String(notice.id)));
  return <div className={styles.root} ref={root}>
    <button type="button" className={styles.bell} ref={trigger} aria-expanded={open}
      aria-label={`Notifications, ${unread.length} unread notices`} onClick={() => setOpen(!open)}>
      <Bell size={20} />{unread.length > 0 && <span className={styles.badge}>{unread.length}</span>}
    </button>
    {open && <section aria-label="Notifications" className={styles.panel}>
      <header><strong>Notifications</strong>{unread.length > 0 &&
        <button type="button" onClick={() => setRead(previous => [...new Set([...previous, ...unread.map(n => String(n.id))])])}>Mark all as read</button>}</header>
      {error && <p role="status">Couldn’t refresh notices. <button onClick={() => setRetry(n => n + 1)}>Retry</button></p>}
      {!error && notices === null && <p role="status">Loading notices…</p>}
      {notices?.length === 0 && <p>No notices yet.</p>}
      {notices?.map(notice => <Link key={notice.id} to={`/notices/${notice.id}`}
        className={styles.item} onClick={() => setOpen(false)}>
        {!read.includes(String(notice.id)) && <small>Unread</small>}{notice.title}
      </Link>)}
      <Link className={styles.footer} to="/notices" onClick={() => setOpen(false)}>View all notices</Link>
    </section>}
  </div>;
}
