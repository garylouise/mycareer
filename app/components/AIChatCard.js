"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { requestAiResponse } from "../lib/aiClient";
import {
  addMessage,
  createConversation,
  listConversationsByContext,
  listMessages,
  updateConversationTitle,
} from "../lib/chatHistoryClient";

function cleanSuggestion(text) {
  return text.replace(/[“”"]/g, "").trim();
}

export default function AIChatCard({
  title = "AI Career Chatbot",
  heading,
  description,
  suggestions = [],
  feature,
  context = {},
  buttonLabel = "Send",
  placeholder = "Ask your question...",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState("");
  const [isDraftConversation, setIsDraftConversation] = useState(true);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [showQuickPrompts, setShowQuickPrompts] = useState(false);

  const fallbackPrompt = useMemo(
    () => (suggestions.length ? cleanSuggestion(suggestions[0]) : "Give me personalized career guidance."),
    [suggestions]
  );

  const refreshConversations = useCallback(async () => {
    try {
      const rows = await listConversationsByContext(feature);
      setConversations(rows);
      if (!activeConversationId && rows.length && !isDraftConversation) {
        setActiveConversationId(rows[0].id);
      }
    } catch {
      setConversations([]);
    }
  }, [activeConversationId, feature, isDraftConversation]);

  useEffect(() => {
    refreshConversations();
  }, [refreshConversations]);

  useEffect(() => {
    if (!activeConversationId) {
      setMessages([]);
      return;
    }

    const loadConversationMessages = async () => {
      setIsLoadingHistory(true);
      setError("");

      try {
        const rows = await listMessages(activeConversationId);
        setMessages(rows.map((item) => ({ role: item.role, content: item.message, id: item.id })));
      } catch (loadError) {
        setError(loadError.message || "Unable to load this conversation.");
      } finally {
        setIsLoadingHistory(false);
      }
    };

    loadConversationMessages();
  }, [activeConversationId]);

  const createNewConversation = () => {
    setIsDraftConversation(true);
    setActiveConversationId("");
    setMessages([]);
    setPrompt("");
    setError("");
  };

  const askAi = async () => {
    setIsLoading(true);
    setError("");

    try {
      const userPrompt = prompt.trim() || fallbackPrompt;
      let conversationId = activeConversationId;

      if (!conversationId) {
        const created = await createConversation(feature, userPrompt.slice(0, 80));
        conversationId = created.id;
        setIsDraftConversation(false);
        setActiveConversationId(conversationId);
        await refreshConversations();
      }

      await addMessage(conversationId, "user", userPrompt, { feature });

      const nextMessages = [...messages, { role: "user", content: userPrompt }];
      setMessages(nextMessages);

      const data = await requestAiResponse({
        feature,
        prompt: userPrompt,
        context,
        history: nextMessages.map((item) => ({ role: item.role, message: item.content })),
      });

      const assistantText = data.answer || "No response generated.";
      await addMessage(conversationId, "assistant", assistantText, { feature });

      if (nextMessages.length <= 1) {
        await updateConversationTitle(conversationId, userPrompt.slice(0, 80));
      }

      setMessages((previous) => [...previous, { role: "assistant", content: assistantText }]);
      await refreshConversations();
      setPrompt("");
    } catch (requestError) {
      setError(requestError.message || "Unable to reach AI right now.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        aria-label="Open Career Guidance Assistant"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full border border-black bg-black text-xl text-white shadow-sm transition hover:bg-zinc-800 active:scale-[0.98]"
      >
        💬
      </button>

      {isOpen ? (
        <>
          <button
            type="button"
            aria-label="Close chat panel"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 bg-black/25"
          />

          <aside className="fixed right-0 top-0 z-50 flex h-screen w-full max-w-2xl flex-col border-l border-zinc-300 bg-white">
            <div className="flex items-start justify-between gap-3 border-b border-zinc-200 px-5 py-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">{title}</p>
                {heading ? <h2 className="text-xl font-semibold">{heading}</h2> : null}
                {description ? <p className="text-sm text-zinc-700">{description}</p> : null}
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 transition hover:bg-zinc-100"
              >
                Close
              </button>
            </div>

            <div className="grid gap-3 border-b border-zinc-200 bg-zinc-50 px-5 py-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Conversation controls</p>
                <button
                  type="button"
                  onClick={createNewConversation}
                  className="border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 transition hover:bg-zinc-100"
                >
                  New Chat
                </button>
              </div>

              <select
                value={activeConversationId}
                onChange={(event) => {
                  const selectedId = event.target.value;
                  setIsDraftConversation(!selectedId);
                  setActiveConversationId(selectedId);
                }}
                className="w-full border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-700"
              >
                <option value="">Start a new conversation</option>
                {conversations.map((conversation) => (
                  <option key={conversation.id} value={conversation.id}>
                    {conversation.title || "Untitled conversation"}
                  </option>
                ))}
              </select>

              <div className="flex items-center justify-between gap-2">
                {!conversations.length ? <p className="text-xs text-zinc-600">No past conversations yet.</p> : <div />}
                {suggestions.length ? (
                  <button
                    type="button"
                    onClick={() => setShowQuickPrompts((previous) => !previous)}
                    className="border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 transition hover:bg-zinc-100"
                  >
                    {showQuickPrompts ? "Hide Quick Prompts" : "Show Quick Prompts"}
                  </button>
                ) : null}
              </div>

              {showQuickPrompts && suggestions.length ? (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => setPrompt(cleanSuggestion(suggestion))}
                      className="shrink-0 rounded-sm border border-zinc-300 bg-white px-3 py-1.5 text-left text-xs font-medium leading-5 text-zinc-800 transition hover:border-zinc-500 hover:text-zinc-950"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {isLoadingHistory ? <p className="px-5 pt-3 text-xs text-zinc-500">Loading conversation...</p> : null}

            <div className="flex-1 overflow-y-auto bg-zinc-50 px-5 py-5">
              {messages.length ? (
                <div className="space-y-5 text-sm">
                  {messages.map((message, index) => (
                    <div
                      key={`${message.id || message.role}-${index}`}
                      className={`max-w-[90%] space-y-2 rounded-sm border px-4 py-3.5 ${
                        message.role === "user"
                          ? "ml-auto border-zinc-800 bg-zinc-900 text-white"
                          : "border-zinc-200 bg-white text-zinc-700"
                      }`}
                    >
                      <p className={`text-xs font-semibold uppercase tracking-widest ${message.role === "user" ? "text-zinc-300" : "text-zinc-500"}`}>
                        {message.role === "user" ? "You" : "Assistant"}
                      </p>
                      <p className="whitespace-pre-wrap leading-6">{message.content}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="border border-zinc-200 bg-white p-4 text-sm text-zinc-600">
                  Start a new chat or open one from your history.
                </div>
              )}
            </div>

            <div className="space-y-3 border-t border-zinc-200 bg-white px-5 py-4">
              <textarea
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                rows={4}
                className="w-full resize-y border border-zinc-400 bg-white px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-700"
                placeholder={placeholder}
              />

              <button
                type="button"
                onClick={askAi}
                disabled={isLoading}
                className="w-full border border-black bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isLoading ? "Thinking..." : buttonLabel}
              </button>

              {error ? <p className="text-sm text-red-700">{error}</p> : null}
            </div>
          </aside>
        </>
      ) : null}
    </>
  );
}
