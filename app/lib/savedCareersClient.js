import { supabase } from "./supabaseClient";

const TABLE_NAME = "user_saved_careers";

function normalizeCareerForSave(career) {
  return {
    slug: String(career?.slug || ""),
    title: String(career?.title || "Untitled Career"),
    summary: String(career?.summary || ""),
    matchExplanation: String(career?.matchExplanation || ""),
    fitConnections: Array.isArray(career?.fitConnections) ? career.fitConnections : [],
    match: Number(career?.match || 0),
    confidence: Number(career?.confidence || 0),
    breakdown: career?.breakdown || { skills: 0, interests: 0, education: 0 },
    strengths: Array.isArray(career?.strengths) ? career.strengths : [],
    gaps: Array.isArray(career?.gaps) ? career.gaps : [],
    learningPath: Array.isArray(career?.learningPath) ? career.learningPath : [],
    requiredSkills: Array.isArray(career?.requiredSkills) ? career.requiredSkills : [],
    certifications: Array.isArray(career?.certifications) ? career.certifications : [],
    preparationSteps: Array.isArray(career?.preparationSteps) ? career.preparationSteps : [],
    responsibilities: Array.isArray(career?.responsibilities) ? career.responsibilities : [],
    dailyTasks: Array.isArray(career?.dailyTasks) ? career.dailyTasks : [],
    workEnvironment: String(career?.workEnvironment || ""),
    realisticExpectations: Array.isArray(career?.realisticExpectations) ? career.realisticExpectations : [],
    salaryRange: String(career?.salaryRange || "Varies by role and location"),
    outlook: String(career?.outlook || "Depends on industry and region"),
  };
}

async function requireUserId() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.id) {
    throw new Error("Please log in to save careers.");
  }

  return user.id;
}

async function readSavedCareers(userId) {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select("careers_json")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || "Unable to load saved careers.");
  }

  return Array.isArray(data?.careers_json) ? data.careers_json : [];
}

async function writeSavedCareers(userId, careers) {
  const { error } = await supabase.from(TABLE_NAME).upsert(
    {
      user_id: userId,
      careers_json: careers,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );

  if (error) {
    throw new Error(error.message || "Unable to save career.");
  }
}

export async function getSavedCareersForCurrentUser() {
  const userId = await requireUserId();
  return readSavedCareers(userId);
}

export async function saveCareerForCurrentUser(career) {
  const userId = await requireUserId();
  const current = await readSavedCareers(userId);
  const normalized = normalizeCareerForSave(career);

  if (!normalized.slug) {
    throw new Error("This career cannot be saved yet.");
  }

  const existingIndex = current.findIndex((item) => item.slug === normalized.slug);
  const next =
    existingIndex >= 0
      ? current.map((item, index) => (index === existingIndex ? normalized : item))
      : [normalized, ...current];

  await writeSavedCareers(userId, next);
  return next;
}

export async function removeSavedCareerForCurrentUser(slug) {
  const userId = await requireUserId();
  const current = await readSavedCareers(userId);
  const next = current.filter((item) => item.slug !== slug);
  await writeSavedCareers(userId, next);
  return next;
}
