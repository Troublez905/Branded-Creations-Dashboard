"use client";
import { useEffect, useState } from "react";

export default function StudioAccess() {
  const [status, setStatus] = useState<{ authorized: boolean; local: boolean; configured: boolean }>();
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    fetch("/api/studio-auth", { cache: "no-store" }).then(r => {
      if (!r.ok) throw new Error();
      return r.json();
    }).then(setStatus).catch(() => setError("Could not check studio access."));
  }, []);
  async function changeAccess(method: "POST" | "DELETE") {
    setBusy(true); setError("");
    try {
      const r = await fetch("/api/studio-auth", { method, ...(method === "POST" ? {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      } : {}) });
      setPasscode("");
      if (!r.ok) { setError((await r.json()).error || "Could not update access."); return; }
      window.location.reload();
    } catch { setError("Could not update studio access."); }
    finally { setBusy(false); }
  }
  return <div className="grid gap-2 text-xs">
    {status?.local ? <span>Private loopback session</span> : status?.authorized ?
      <button className="rounded border px-2 py-1" disabled={busy} onClick={() => void changeAccess("DELETE")}>Lock studio</button> :
      status?.configured ? <form className="grid gap-1" onSubmit={e => { e.preventDefault(); void changeAccess("POST"); }}>
        <label htmlFor="studio-passcode">Studio passcode</label>
        <input id="studio-passcode" className="rounded border bg-black/30 px-2 py-1" type="password" autoComplete="current-password" value={passcode} onChange={e => setPasscode(e.target.value)} maxLength={512} required />
        <button className="rounded border px-2 py-1" disabled={busy}>Unlock studio</button>
      </form> : status && <span>Studio sign-in is not configured. Shared data is locked.</span>}
    {error && <span role="alert">{error}</span>}
  </div>;
}

