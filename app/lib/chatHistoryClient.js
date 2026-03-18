import { supabase } from "./supabaseClient";

async function requireUserId() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.id) {
    throw new Error("Please log in to use chat history.");
  }

  return user.id;
}

export async function listConversationsByContext(contextType) {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from("chat_conversations")
    .select("id, title, context_type, created_at, updated_at")
    .eq("user_id", userId)
    .eq("context_type", contextType)
    .order("updated_at", { ascending: false })
    .limit(20);

  if (error) {
    throw new Error(error.message || "Unable to load conversations.");
  }

  return data || [];
}

export async function createConversation(contextType, title) {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from("chat_conversations")
    .insert({
      user_id: userId,
      context_type: contextType,
      title: title || "New conversation",
      updated_at: new Date().toISOString(),
    })
    .select("id, title, context_type, created_at, updated_at")
    .single();

  if (error) {
    throw new Error(error.message || "Unable to create conversation.");
  }

  return data;
}

export async function updateConversationTitle(conversationId, title) {
  const { error } = await supabase
    .from("chat_conversations")
    .update({ title, updated_at: new Date().toISOString() })
    .eq("id", conversationId);

  if (error) {
    throw new Error(error.message || "Unable to update conversation title.");
  }
}

export async function listMessages(conversationId) {
  const { data, error } = await supabase
    .from("chat_messages")
    .select("id, role, message, created_at")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(error.message || "Unable to load conversation messages.");
  }

  return data || [];
}

export async function addMessage(conversationId, role, message, metadata = null) {
  const userId = await requireUserId();

  const { data, error } = await supabase
    .from("chat_messages")
    .insert({
      conversation_id: conversationId,
      user_id: userId,
      role,
      message,
      metadata,
    })
    .select("id, role, message, created_at")
    .single();

  if (error) {
    throw new Error(error.message || "Unable to save message.");
  }

  await supabase
    .from("chat_conversations")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", conversationId);

  return data;
}
