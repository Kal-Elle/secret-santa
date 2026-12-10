// ─── Edit this file to change the group ───────────────────────────────

export const EVENT_NAME = "Secret Santa 2026";

export const PARTICIPANTS = [
  "Vanshika",
  "Himanshu",
  "Aastha",
  "Gaurav",
  "Utkarsh",
  "Khushi",
  "Prakriti",
  "Yashika",
  "Akshay",
  "Ashish",
];

// Optional pairs read from the FIXED_PAIRS environment variable (set in Vercel,
// never in the code). Format: "Giver:Receiver" (comma-separate several).
export function fixedPairs(): Record<string, string> {
  const raw = process.env.FIXED_PAIRS || "";
  const out: Record<string, string> = {};
  for (const part of raw.split(",")) {
    const [g, r] = part.split(":").map((s) => s.trim());
    if (g && r) out[g] = r;
  }
  return out;
}
