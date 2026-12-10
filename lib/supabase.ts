import { createClient } from "@supabase/supabase-js";

// Server-only client. The service-role key never reaches the browser.
export function db() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set");
  return createClient(url, key, { auth: { persistSession: false } });
}

export function checkAdmin(password: unknown) {
  const expected = process.env.ADMIN_PASSWORD;
  return typeof password === "string" && !!expected && password === expected;
}
