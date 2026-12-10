import { EVENT_NAME } from "@/lib/config";

export default function Home() {
  return (
    <main className="wrap">
      <div className="card">
        <div className="gift">🎄</div>
        <div className="eyebrow" style={{ marginTop: 14 }}>{EVENT_NAME}</div>
        <h1>Nothing to see here</h1>
        <p>Open the personal link you were sent to reveal who you're gifting.</p>
      </div>
    </main>
  );
}
