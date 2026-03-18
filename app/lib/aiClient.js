export async function requestAiResponse({ feature, prompt, context = {}, history = [] }) {
  const response = await fetch("/api/ai/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ feature, prompt, context, history }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.error || "AI request failed.");
  }

  return data;
}
