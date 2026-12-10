import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/supabase";

export const dynamic = "force-dynamic";

// Delete-and-return in one statement: the row can be handed out exactly once.
export async function POST(req: NextRequest) {
  const { id } = await req.json().catch(() => ({}));
  if (typeof id !== "string" || !id) return NextResponse.json({ error: "Bad link" }, { status: 400 });

  const { data, error } = await db().from("draws").delete().eq("id", id).select("giver, ciphertext, iv");
  if (error) return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  if (!data || data.length === 0) return NextResponse.json({ error: "gone" }, { status: 410 });

  return NextResponse.json(data[0], { headers: { "Cache-Control": "no-store" } });
}
