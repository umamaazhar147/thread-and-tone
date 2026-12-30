import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function requireUser(request: NextRequest) {
  const auth = request.headers.get("authorization");
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) return { user: null, error: NextResponse.json({ error: "Please sign in." }, { status: 401 }) };
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) return { user: null, error: NextResponse.json({ error: "Your session has expired. Sign in again." }, { status: 401 }) };
  return { user: data.user, error: null };
}
