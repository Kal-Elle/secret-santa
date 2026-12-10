import { NextRequest, NextResponse } from "next/server";
import { db, checkAdmin } from "@/lib/supabase";
import { PARTICIPANTS } from "@/lib/config";

export const dynamic = "force-dynamic";

// Organizer view: who has opened their link. Never shows who drew whom.
export async function POST(req: NextRequest) {
  const { password } = await req.json().catch(() => ({}));
  if (!checkAdmin(password)) return NextResponse.json({ error: "Wrong password" }, { status: 401 });

  const { data, error } = await db().from("draws").select("giver");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const pending = new Set((data ?? []).map((r) => r.giver));
  const hasDraw = pending.size > 0;
  return NextResponse.json({
    hasDraw,
    people: PARTICIPANTS.map((name) => ({ name, opened: !pending.has(name) })),
  });
}
