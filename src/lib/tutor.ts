export async function askTutor(question: string, userId: string | null): Promise<string> {
  const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/tutor`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
  };
  if (userId) {
    const { supabase } = await import("./supabaseClient");
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(apiUrl, {
    method: "POST",
    headers,
    body: JSON.stringify({ question }),
  });
  if (!response.ok) {
    throw new Error(`Tutor request failed (${response.status})`);
  }
  const payload: unknown = await response.json();
  if (
    payload &&
    typeof payload === "object" &&
    "reply" in payload &&
    typeof (payload as { reply: unknown }).reply === "string"
  ) {
    return (payload as { reply: string }).reply;
  }
  throw new Error("Unexpected tutor response");
}
