import { randomInt } from "crypto";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Builds one single loop through everyone (A -> B -> C -> ... -> A):
 * nobody draws themselves and nobody ends up in a 2-person swap.
 * Fixed pairs are kept together as a segment of the loop; the rest is random.
 */
export function makeDraw(
  participants: string[],
  fixed: Record<string, string> = {}
): Array<{ giver: string; receiver: string }> {
  const names = new Set(participants);
  if (names.size !== participants.length) throw new Error("Duplicate names in PARTICIPANTS");
  if (participants.length < 3) throw new Error("Need at least 3 participants");

  const used = new Set<string>();
  const segments: string[][] = [];
  for (const [giver, receiver] of Object.entries(fixed)) {
    if (!names.has(giver) || !names.has(receiver)) throw new Error(`Fixed pair ${giver}->${receiver} uses an unknown name`);
    if (giver === receiver) throw new Error("A fixed pair can't be the same person");
    if (used.has(giver) || used.has(receiver)) throw new Error("Fixed pairs must not overlap");
    used.add(giver);
    used.add(receiver);
    segments.push([giver, receiver]);
  }
  for (const n of participants) if (!used.has(n)) segments.push([n]);

  const order = shuffle(segments).flat();
  return order.map((giver, i) => ({ giver, receiver: order[(i + 1) % order.length] }));
}
