import {
  getScopedStorageItem,
  setScopedStorageItem,
} from "./userScopedStorage";

const STORAGE_KEY = "mycareer_ai_results_v1";

function normalizeSpecializationGuidance(input) {
  if (!Array.isArray(input)) {
    return [];
  }

  return input
    .slice(0, 6)
    .map((item) => ({
      specialization: String(item?.specialization || "Recommended specialization").trim(),
      fitReason: String(item?.fitReason || "This specialization aligns with your profile.").trim(),
      firstSteps: Array.isArray(item?.firstSteps)
        ? item.firstSteps.map((value) => String(value).trim()).filter(Boolean).slice(0, 4)
        : [],
    }))
    .filter((item) => item.specialization);
}

function slugify(value) {
  return String(value || "career-path")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

function normalizeRecommendation(item, index = 0) {
  const match = Number.isFinite(Number(item?.match))
    ? Math.min(99, Math.max(50, Number(item.match)))
    : 70;

  const title = String(item?.title || `Recommended Career ${index + 1}`).trim();
  const reason = String(item?.reason || "Your skills, interests, and work preferences align well with this career direction.").trim();
  const nextStep = String(item?.nextStep || "Build practical skills through focused projects.").trim();
  const matchExplanation = String(item?.matchExplanation || reason).trim();
  const fitConnections = Array.isArray(item?.fitConnections)
    ? item.fitConnections.map((value) => String(value).trim()).filter(Boolean)
    : [];
  const requiredSkills = Array.isArray(item?.requiredSkills)
    ? item.requiredSkills.map((value) => String(value).trim()).filter(Boolean)
    : [];
  const learningPath = Array.isArray(item?.learningPath)
    ? item.learningPath.map((value) => String(value).trim()).filter(Boolean)
    : [];
  const certifications = Array.isArray(item?.certifications)
    ? item.certifications.map((value) => String(value).trim()).filter(Boolean)
    : [];
  const preparationSteps = Array.isArray(item?.preparationSteps)
    ? item.preparationSteps.map((value) => String(value).trim()).filter(Boolean)
    : [];
  const responsibilities = Array.isArray(item?.responsibilities)
    ? item.responsibilities.map((value) => String(value).trim()).filter(Boolean)
    : [];
  const dailyTasks = Array.isArray(item?.dailyTasks)
    ? item.dailyTasks.map((value) => String(value).trim()).filter(Boolean)
    : [];
  const workEnvironment = String(item?.workEnvironment || "Mixed environment depending on employer and role setup.").trim();
  const realisticExpectations = Array.isArray(item?.realisticExpectations)
    ? item.realisticExpectations.map((value) => String(value).trim()).filter(Boolean)
    : [];

  return {
    slug: `${slugify(title)}-${index + 1}`,
    title,
    summary: reason,
    matchExplanation,
    fitConnections,
    match,
    confidence: Math.min(0.99, Math.max(0.5, match / 100)),
    breakdown: {
      skills: Math.min(99, match + 2),
      interests: match,
      education: Math.max(50, match - 3),
    },
    strengths: [reason],
    gaps: requiredSkills.length ? requiredSkills.slice(0, 3).map((skill) => `Develop stronger ${skill}`) : ["Skill depth", "Portfolio evidence"],
    learningPath: learningPath.length ? learningPath : [nextStep],
    requiredSkills: requiredSkills.length ? requiredSkills : ["Role-specific domain knowledge", "Communication", "Execution"],
    certifications,
    preparationSteps: preparationSteps.length ? preparationSteps : [nextStep],
    responsibilities,
    dailyTasks,
    workEnvironment,
    realisticExpectations,
    salaryRange: "Varies by role and location",
    outlook: "Positive with consistent upskilling",
  };
}

export function normalizeRecommendations(input) {
  if (!Array.isArray(input)) {
    return [];
  }

  return input.slice(0, 5).map((item, index) => normalizeRecommendation(item, index));
}

export async function saveGeneratedResults(input, options = {}) {
  const normalized = normalizeRecommendations(input);
  const specializationGuidance = normalizeSpecializationGuidance(options?.specializationGuidance);
  const targetField = String(options?.targetField || "None").trim() || "None";

  await setScopedStorageItem(
    STORAGE_KEY,
    JSON.stringify({
      recommendations: normalized,
      specializationGuidance,
      targetField,
    })
  );
}

export async function loadGeneratedResults() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = await getScopedStorageItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return normalizeRecommendations(parsed);
    }

    return normalizeRecommendations(parsed?.recommendations);
  } catch {
    return [];
  }
}

export async function loadSpecializationGuidance() {
  if (typeof window === "undefined") {
    return { targetField: "None", specializationGuidance: [] };
  }

  try {
    const raw = await getScopedStorageItem(STORAGE_KEY);
    if (!raw) {
      return { targetField: "None", specializationGuidance: [] };
    }

    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return { targetField: "None", specializationGuidance: [] };
    }

    return {
      targetField: String(parsed?.targetField || "None").trim() || "None",
      specializationGuidance: normalizeSpecializationGuidance(parsed?.specializationGuidance),
    };
  } catch {
    return { targetField: "None", specializationGuidance: [] };
  }
}
