import { db } from "@/lib/supabase";
import { EVENT_NAME } from "@/lib/config";
import RevealButton from "./RevealButton";

export const dynamic = "force-dynamic";

// Opening the link only LOOKS at the row; it never deletes it.
// That way WhatsApp/Slack link previews can't burn the draw. Only the button does.
export default async function RevealPage({ params }: { params: { id: string } }) {
  const { data } = await db().from("draws").select("giver").eq("id", params.id).maybeSingle();

  if (!data) {
    return (
      <main className="wrap">
        <div className="card">
          <div className="gift">🔒</div>
          <div className="eyebrow" style={{ marginTop: 14 }}>{EVENT_NAME}</div>
          <h1>This draw has already been revealed</h1>
          <p>Each link works only once, and it has been opened already. The name is gone for good.</p>
          <p>If this wasn't you, tell the organizer: it means someone else opened your link.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="wrap">
      <div className="card">
        <RevealButton id={params.id} giver={data.giver} eventName={EVENT_NAME} />
      </div>
      <div className="foot">Ho ho ho. Keep it secret 🤫</div>
    </main>
  );
}
