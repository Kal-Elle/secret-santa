import { NextRequest, NextResponse } from "next/server";
import { createCipheriv, randomBytes } from "crypto";
import { db, checkAdmin } from "@/lib/supabase";
import { makeDraw } from "@/lib/draw";
import { PARTICIPANTS, fixedPairs } from "@/lib/config";

export const dynamic = "force-dynamic";

const b64url = (b: Buffer) => b.toString("base64url");

// AES-256-GCM. Output = ciphertext||authTag, which is what the browser's WebCrypto expects.
function encrypt(text: string) {
  const key = randomBytes(32);
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ct = Buffer.concat([cipher.update(text, "utf8"), cipher.final(), cipher.getAuthTag()]);
  return { key: b64url(key), iv: b64url(iv), ciphertext: b64url(ct) };
}

// POST: run the draw (wipes any previous draw if confirmRedraw is true)
export async function POST(req: NextRequest) {
  const { password, confirmRedraw } = await req.json().catch(() => ({}));
  if (!checkAdmin(password)) return NextResponse.json({ error: "Wrong password" }, { status: 401 });

  const supabase = db();
  const { count } = await supabase.from("draws").select("id", { count: "exact", head: true });
  if ((count ?? 0) > 0 && !confirmRedraw) {
    return NextResponse.json({ error: "A draw already exists.", existing: count }, { status: 409 });
  }
  await supabase.from("draws").delete().neq("id", "");

  const origin = req.headers.get("origin") || new URL(req.url).origin;
  const pairs = makeDraw(PARTICIPANTS, fixedPairs());

  const rows: { id: string; giver: string; ciphertext: string; iv: string }[] = [];
  const links: { giver: string; url: string }[] = [];
  for (const { giver, receiver } of pairs) {
    const id = b64url(randomBytes(12));
    const { key, iv, ciphertext } = encrypt(receiver);
    rows.push({ id, giver, ciphertext, iv });
    // The key lives only in the #fragment: browsers never send it to the server,
    // and it is never stored. Without it, the database row is unreadable.
    links.push({ giver, url: `${origin}/r/${id}#${key}` });
  }

  const { error } = await supabase.from("draws").insert(rows);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Keep the links in the participants' original order so nothing hints at the loop.
  links.sort((a, b) => PARTICIPANTS.indexOf(a.giver) - PARTICIPANTS.indexOf(b.giver));
  return NextResponse.json({ links });
}

// DELETE: wipe everything (use after Christmas)
export async function DELETE(req: NextRequest) {
  const { password } = await req.json().catch(() => ({}));
  if (!checkAdmin(password)) return NextResponse.json({ error: "Wrong password" }, { status: 401 });
  const { error } = await db().from("draws").delete().neq("id", "");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
