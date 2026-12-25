const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const SYSTEM_PROMPT =
  "You are Code Academy's friendly educational coding tutor. The audience includes beginners and minors. " +
  "Give age-appropriate, safe, concise explanations. Focus on programming education such as HTML, CSS, " +
  "JavaScript, and Python. Do not ask for personal data, passwords, or secrets. If asked for dangerous or " +
  "harmful instructions, refuse and redirect to safe learning.";

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

// Per-instance sliding-window rate limit (best effort; instances reset on cold start).
const RATE_LIMIT_MAX = 10;
const RATE_LIMIT_WINDOW_MS = 60_000;
const recentCalls = new Map<string, number[]>();

function isRateLimited(key: string, now: number): boolean {
  const timestamps = (recentCalls.get(key) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX) {
    recentCalls.set(key, timestamps);
    return true;
  }
  timestamps.push(now);
  recentCalls.set(key, timestamps);
  return false;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return new Response(
        JSON.stringify({ error: "Method not allowed." }),
        { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const body = await req.json().catch(() => null);
    const message = String((body as { message?: unknown } | null)?.message ?? "").trim();
    if (!message || message.length > 1000) {
      return new Response(
        JSON.stringify({ error: "Please send a message under 1,000 characters." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const callerKey =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("authorization")?.slice(0, 24) ||
      "anonymous";
    if (isRateLimited(callerKey, Date.now())) {
      return new Response(
        JSON.stringify({ error: "Too many questions too fast. Please wait a moment and try again." }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const apiKey = Deno.env.get("OPENROUTER_API_KEY");
    if (!apiKey) {
      return new Response(
        JSON.stringify({
          reply:
            "The AI guide is not connected yet. You can still explore the lessons and playground — and ask about HTML, CSS, JavaScript, or Python basics.",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const messages: ChatMessage[] = [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: message },
    ];

    const aiResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "meta-llama/llama-3.1-8b-instruct",
        messages,
        max_tokens: 450,
      }),
    });

    if (!aiResponse.ok) {
      throw new Error(`AI provider error (${aiResponse.status})`);
    }
    const result = (await aiResponse.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reply = result.choices?.[0]?.message?.content?.trim();
    return new Response(
      JSON.stringify({ reply: reply || "I couldn't generate a response. Please try again." }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch {
    return new Response(
      JSON.stringify({ error: "The AI service had a problem. Please try again in a moment." }),
      { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
