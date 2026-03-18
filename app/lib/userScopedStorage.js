import { supabase } from "./supabaseClient";

const LEGACY_STORAGE_KEYS = ["mycareer_ai_results_v1", "mycareer_assessment_draft_v1"];

function clearLegacyGlobalKeys() {
  if (typeof window === "undefined") {
    return;
  }

  LEGACY_STORAGE_KEYS.forEach((key) => {
    window.localStorage.removeItem(key);
  });
}

async function resolveCurrentUserId() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user?.id || "";
}

function buildScopedKey(baseKey, userId) {
  return `${baseKey}:${userId}`;
}

export async function getScopedStorageItem(baseKey) {
  if (typeof window === "undefined") {
    return null;
  }

  clearLegacyGlobalKeys();

  const userId = await resolveCurrentUserId();
  if (!userId) {
    return null;
  }

  return window.localStorage.getItem(buildScopedKey(baseKey, userId));
}

export async function setScopedStorageItem(baseKey, value) {
  if (typeof window === "undefined") {
    return;
  }

  clearLegacyGlobalKeys();

  const userId = await resolveCurrentUserId();
  if (!userId) {
    return;
  }

  window.localStorage.setItem(buildScopedKey(baseKey, userId), value);
}

export async function removeScopedStorageItem(baseKey) {
  if (typeof window === "undefined") {
    return;
  }

  clearLegacyGlobalKeys();

  const userId = await resolveCurrentUserId();
  if (!userId) {
    return;
  }

  window.localStorage.removeItem(buildScopedKey(baseKey, userId));
}

export function clearLegacySharedStorage() {
  clearLegacyGlobalKeys();
}