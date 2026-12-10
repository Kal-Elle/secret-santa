"use client";

import { useState } from "react";

type Link = { giver: string; url: string };
type Person = { name: string; opened: boolean };

export default function Admin() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [links, setLinks] = useState<Link[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [hasDraw, setHasDraw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState("");

  async function call(path: string, method: string, body: object) {
    const res = await fetch(path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password, ...body }),
    });
    const json = await res.json().catch(() => ({}));
    return { res, json };
  }

  async function loadStatus() {
    setErr("");
    setBusy(true);
    const { res, json } = await call("/api/status", "POST", {});
    setBusy(false);
    if (!res.ok) { setErr(json.error || "Failed"); return false; }
    setPeople(json.people);
    setHasDraw(json.hasDraw);
    setAuthed(true);
    return true;
  }

  async function runDraw() {
    setErr("");
    let confirmRedraw = false;
    if (hasDraw) {
      if (!confirm("A draw already exists. Redrawing destroys ALL current links, including ones already sent. Continue?")) return;
      confirmRedraw = true;
    }
    setBusy(true);
    const { res, json } = await call("/api/draw", "POST", { confirmRedraw });
    setBusy(false);
    if (!res.ok) { setErr(json.error || "Draw failed"); return; }
    setLinks(json.links);
    await loadStatus();
  }

  async function wipe() {
    if (!confirm("Delete every remaining link? Nobody who hasn't opened theirs will be able to.")) return;
    setBusy(true);
    const { res, json } = await call("/api/draw", "DELETE", {});
    setBusy(false);
    if (!res.ok) { setErr(json.error || "Failed"); return; }
    setLinks([]);
    await loadStatus();
  }

  function message(l: Link) {
    return `🎅 Hi ${l.giver}! Your Secret Santa draw is ready.\n\nOpen this link when you're alone. It works only ONCE, so remember the name you get:\n${l.url}`;
  }

  async function copy(l: Link) {
    await navigator.clipboard.writeText(message(l));
    setCopied(l.giver);
    setTimeout(() => setCopied(""), 1500);
  }

  if (!authed) {
    return (
      <main className="wrap">
        <div className="card">
          <div className="gift">🎄</div>
          <div className="eyebrow" style={{ marginTop: 14 }}>Organizer</div>
          <h1>Secret Santa admin</h1>
          <input
            type="password"
            placeholder="Admin password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadStatus()}
          />
          <button className="btn" onClick={loadStatus} disabled={busy || !password}>Enter</button>
          {err && <div className="err">{err}</div>}
        </div>
      </main>
    );
  }

  const opened = people.filter((p) => p.opened).length;

  return (
    <main className="wrap">
      <div className="card">
        <div className="eyebrow">Organizer</div>
        <h1>{links.length ? "Send these links" : hasDraw ? "Draw in progress" : "Ready to draw"}</h1>

        {links.length > 0 ? (
          <>
            <div className="warn">
              These links are shown <strong>only now</strong>. They aren't stored anywhere. Send each one before leaving this page.
              Don't open them yourself: opening one burns it.
            </div>
            <ul className="list">
              {links.map((l) => (
                <li key={l.giver}>
                  <span className="who">{l.giver}</span>
                  <span className="row">
                    <button className="btn small ghost" onClick={() => copy(l)}>
                      {copied === l.giver ? "Copied ✓" : "Copy"}
                    </button>
                    <a className="btn small" href={`https://wa.me/?text=${encodeURIComponent(message(l))}`} target="_blank" rel="noreferrer">
                      WhatsApp
                    </a>
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : hasDraw ? (
          <>
            <p>{opened} of {people.length} have revealed their name.</p>
            <ul className="list">
              {people.map((p) => (
                <li key={p.name}>
                  <span className="who">{p.name}</span>
                  <span className={`pill ${p.opened ? "yes" : "no"}`}>{p.opened ? "Revealed" : "Not yet"}</span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p>
            {people.length} participants. No active links right now: either nobody has drawn yet, or everyone has already revealed.
          </p>
        )}

        <div className="tabs">
          <button className="btn ghost" onClick={loadStatus} disabled={busy}>Refresh</button>
          <button className="btn" onClick={runDraw} disabled={busy}>{hasDraw ? "Redraw" : "Run the draw"}</button>
        </div>
        {hasDraw && <button className="btn ghost" onClick={wipe} disabled={busy}>Wipe everything</button>}
        {err && <div className="err">{err}</div>}
      </div>
    </main>
  );
}
