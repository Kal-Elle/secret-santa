"use client";

import { useState } from "react";

function fromB64url(s: string): Uint8Array<ArrayBuffer> {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function decrypt(keyB64: string, ivB64: string, ctB64: string) {
  const key = await crypto.subtle.importKey("raw", fromB64url(keyB64), "AES-GCM", false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64url(ivB64) }, key, fromB64url(ctB64));
  return new TextDecoder().decode(plain);
}

type State = "ready" | "confirm" | "loading" | "shown" | "gone" | "error";

export default function RevealButton({ id, giver, eventName }: { id: string; giver: string; eventName: string }) {
  const [state, setState] = useState<State>("ready");
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");

  async function reveal() {
    const key = window.location.hash.slice(1);
    if (!key) {
      setState("error");
      setMsg("This link looks incomplete (the part after # is missing). Ask the organizer to resend it, and copy the full link.");
      return;
    }
    setState("loading");
    try {
      const res = await fetch("/api/reveal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
        cache: "no-store",
      });
      if (res.status === 410) { setState("gone"); return; }
      if (!res.ok) throw new Error();
      const { iv, ciphertext } = await res.json();
      setName(await decrypt(key, iv, ciphertext));
      // Remove the key from the address bar and history
      history.replaceState(null, "", window.location.pathname);
      setState("shown");
    } catch {
      setState("error");
      setMsg("Couldn't decrypt the name. The link may have been copied incompletely.");
    }
  }

  if (state === "shown") {
    return (
      <>
        <div className="eyebrow">{eventName}</div>
        <p style={{ marginTop: 14 }}>{giver}, you are the Secret Santa for</p>
        <div className="name">{name}</div>
        <div className="gift" style={{ fontSize: 40, marginTop: 6 }}>🎁</div>
        <div className="warn">
          <strong>Remember this name now.</strong> This link has been destroyed. If you close or refresh this page, the name is gone forever.
        </div>
      </>
    );
  }

  if (state === "gone") {
    return (
      <>
        <div className="gift">🔒</div>
        <h1>Already revealed</h1>
        <p>This link was opened a moment ago, so the name is gone.</p>
      </>
    );
  }

  if (state === "error") {
    return (
      <>
        <div className="gift">⚠️</div>
        <h1>Something's off</h1>
        <p>{msg}</p>
      </>
    );
  }

  return (
    <>
      <div className="gift">🎅</div>
      <div className="eyebrow" style={{ marginTop: 14 }}>{eventName}</div>
      <h1>Hi {giver}!</h1>
      <p>Your Secret Santa draw is waiting. Make sure nobody is looking at your screen.</p>
      {state === "confirm" || state === "loading" ? (
        <>
          <div className="warn">
            You can see the name <strong>only once</strong>. After this, the link is destroyed and nobody (not even the organizer) can show it again.
          </div>
          <button className="btn" onClick={reveal} disabled={state === "loading"}>
            {state === "loading" ? "Unwrapping…" : "Yes, reveal it now"}
          </button>
          <button className="btn ghost" onClick={() => setState("ready")} disabled={state === "loading"}>
            Not now
          </button>
        </>
      ) : (
        <button className="btn" onClick={() => setState("confirm")}>Reveal my Secret Santa</button>
      )}
    </>
  );
}
