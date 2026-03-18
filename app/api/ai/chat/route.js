import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

function isQuotaError(error) {
  const message = String(error?.message || "").toLowerCase();
  return message.includes("429") || message.includes("quota") || message.includes("rate limit");
}

function isModelNotFoundError(error) {
  const message = String(error?.message || "").toLowerCase();
  return message.includes("404") || message.includes("no longer available") || message.includes("model") && message.includes("not found");
}

function parseRetrySeconds(errorMessage) {
  const fromHuman = /retry in\s+([\d.]+)s/i.exec(errorMessage || "");
  if (fromHuman?.[1]) {
    return Math.max(1, Math.round(Number(fromHuman[1])));
  }

  const fromProto = /"retryDelay":"(\d+)s"/i.exec(errorMessage || "");
  if (fromProto?.[1]) {
    return Math.max(1, Number(fromProto[1]));
  }

  return 15;
}

function stripCodeFences(value) {
  if (!value) {
    return "";
  }

  return value
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

function parseRecommendations(rawText) {
  try {
    const parsed = JSON.parse(stripCodeFences(rawText));
    if (!Array.isArray(parsed?.recommendations)) {
      return { recommendations: [], specializationGuidance: [] };
    }

    const recommendations = parsed.recommendations
      .slice(0, 3)
      .map((item) => ({
        title: String(item.title || "Recommended career path").trim(),
        match: Number.isFinite(Number(item.match)) ? Math.min(99, Math.max(50, Number(item.match))) : 70,
        reason: String(item.reason || "Your skills, interests, and work preferences align well with this career direction.").trim(),
        nextStep: String(item.nextStep || "Build practical skills and portfolio projects.").trim(),
        matchExplanation: String(item.matchExplanation || item.reason || "Your profile aligns with this path.").trim(),
        fitConnections: Array.isArray(item.fitConnections)
          ? item.fitConnections.slice(0, 5).map((value) => String(value).trim()).filter(Boolean)
          : [],
        requiredSkills: Array.isArray(item.requiredSkills)
          ? item.requiredSkills.slice(0, 8).map((value) => String(value).trim()).filter(Boolean)
          : [],
        learningPath: Array.isArray(item.learningPath)
          ? item.learningPath.slice(0, 6).map((value) => String(value).trim()).filter(Boolean)
          : [],
        certifications: Array.isArray(item.certifications)
          ? item.certifications.slice(0, 5).map((value) => String(value).trim()).filter(Boolean)
          : [],
        preparationSteps: Array.isArray(item.preparationSteps)
          ? item.preparationSteps.slice(0, 6).map((value) => String(value).trim()).filter(Boolean)
          : [],
        responsibilities: Array.isArray(item.responsibilities)
          ? item.responsibilities.slice(0, 6).map((value) => String(value).trim()).filter(Boolean)
          : [],
        dailyTasks: Array.isArray(item.dailyTasks)
          ? item.dailyTasks.slice(0, 6).map((value) => String(value).trim()).filter(Boolean)
          : [],
        workEnvironment: String(item.workEnvironment || "Mixed environment depending on employer and role setup.").trim(),
        realisticExpectations: Array.isArray(item.realisticExpectations)
          ? item.realisticExpectations.slice(0, 6).map((value) => String(value).trim()).filter(Boolean)
          : [],
      }));

    const specializationGuidance = Array.isArray(parsed?.specializationGuidance)
      ? parsed.specializationGuidance
        .slice(0, 5)
        .map((item) => ({
          specialization: String(item?.specialization || "Recommended specialization").trim(),
          fitReason: String(item?.fitReason || "This specialization aligns with your profile.").trim(),
          firstSteps: Array.isArray(item?.firstSteps)
            ? item.firstSteps.slice(0, 4).map((value) => String(value).trim()).filter(Boolean)
            : [],
        }))
      : [];

    return { recommendations, specializationGuidance };
  } catch {
    return { recommendations: [], specializationGuidance: [] };
  }
}

function parseSavedComparison(rawText) {
  try {
    const parsed = JSON.parse(stripCodeFences(rawText));

    const overview = String(parsed?.overview || "").trim();
    const decisionLens = String(parsed?.decisionLens || "").trim();

    const recommendedFocus = {
      careerTitle: String(parsed?.recommendedFocus?.careerTitle || "").trim(),
      reason: String(parsed?.recommendedFocus?.reason || "").trim(),
    };

    const careerSnapshots = Array.isArray(parsed?.careerSnapshots)
      ? parsed.careerSnapshots
          .slice(0, 4)
          .map((item) => ({
            careerTitle: String(item?.careerTitle || "").trim(),
            keyPoints: Array.isArray(item?.keyPoints)
              ? item.keyPoints.slice(0, 4).map((value) => String(value).trim()).filter(Boolean)
              : [],
          }))
          .filter((item) => item.careerTitle && item.keyPoints.length)
      : [];

    const tradeoffs = Array.isArray(parsed?.tradeoffs)
      ? parsed.tradeoffs.slice(0, 5).map((value) => String(value).trim()).filter(Boolean)
      : [];

    const actionPlan = Array.isArray(parsed?.actionPlan)
      ? parsed.actionPlan.slice(0, 5).map((value) => String(value).trim()).filter(Boolean)
      : [];

    if (!overview) {
      return null;
    }

    return {
      overview,
      decisionLens,
      recommendedFocus,
      careerSnapshots,
      tradeoffs,
      actionPlan,
    };
  } catch {
    return null;
  }
}

function buildFallbackSavedComparison(context) {
  const careers = Array.isArray(context?.savedCareers) ? context.savedCareers : [];
  if (!careers.length) {
    return {
      overview: "Save at least two careers to generate a meaningful side-by-side AI comparison.",
      decisionLens: "Use readiness, growth potential, and skill-gap effort as your three decision criteria.",
      recommendedFocus: {
        careerTitle: "",
        reason: "No saved careers available yet.",
      },
      careerSnapshots: [],
      tradeoffs: [],
      actionPlan: [
        "Save 2-3 careers from your results dashboard.",
        "Run Compare with AI to generate an evidence-based recommendation.",
      ],
    };
  }

  const byMatch = [...careers].sort((a, b) => Number(b?.match || 0) - Number(a?.match || 0));
  const best = byMatch[0];

  return {
    overview: `Among your saved options, ${best?.title || "one career"} currently shows the strongest immediate alignment based on match and captured strengths.`,
    decisionLens:
      "Choose the path that balances near-term readiness (current match) with long-term upside (outlook and growth opportunities).",
    recommendedFocus: {
      careerTitle: String(best?.title || "Top-alignment option").trim(),
      reason:
        "This path has the strongest current alignment signal and may require fewer short-term skill corrections to become interview-ready.",
    },
    careerSnapshots: byMatch.slice(0, 4).map((career) => ({
      careerTitle: String(career?.title || "Saved career").trim(),
      keyPoints: [
        `Current match signal: ${Number(career?.match || 0)}%.`,
        `Primary strength: ${(career?.strengths || [])[0] || "Not enough data captured yet."}`,
        `Primary gap: ${(career?.gaps || [])[0] || "No major gap captured."}`,
      ],
    })),
    tradeoffs: [
      "Higher-match careers may offer faster entry, but not always the highest long-term ceiling.",
      "Lower-match careers can still be strong choices if they align with your long-term interests and motivation.",
    ],
    actionPlan: [
      "Pick one target role for the next 30 days and focus your learning there.",
      "Close the top one or two skill gaps with projects or certifications.",
      "Re-run comparison after new progress to validate your direction.",
    ],
  };
}

function savedComparisonPrompt(prompt, context) {
  return `You are an AI career strategist for MyCareer.
Produce a structured comparison that helps users make a career decision without overwhelming text.

User request: ${prompt}
Saved careers context: ${JSON.stringify(context?.savedCareers || [])}
Selected career focus: ${JSON.stringify(context?.selectedCareer || null)}

Return ONLY valid JSON in this exact structure:
{
  "overview": "2-4 concise sentences summarizing the most important comparison insight.",
  "decisionLens": "One concise sentence describing how to decide between options.",
  "recommendedFocus": {
    "careerTitle": "Single best next-focus career title",
    "reason": "Specific reason tied to user readiness, strengths, gaps, and outlook"
  },
  "careerSnapshots": [
    {
      "careerTitle": "Career name",
      "keyPoints": ["3-4 concrete comparison bullets"]
    }
  ],
  "tradeoffs": ["2-5 tradeoff bullets users should consider"],
  "actionPlan": ["3-5 practical next actions for the next 30 days"]
}

Rules:
- Keep wording specific and decision-oriented, not generic.
- Mention concrete strengths and skill gaps when available.
- Keep each keyPoints item short and high-signal.
- No markdown and no code fences.`;
}

function assessmentPrompt(context) {
  return `You are a career advisor for the MyCareer app.
Generate exactly 3 personalized career recommendations.

Important:
- The app serves all users, not just tech users.
- Consider careers across multiple industries (e.g., healthcare, education, finance, business operations, skilled trades, public service, creative fields, logistics, hospitality, law/policy, science, technology).
- If the profile is mixed, return a balanced set from different fields rather than only one industry.
- Only return tech-heavy roles when the user's profile strongly points to tech.
- Treat any custom user-entered items in skills, interests, preferences, or experience as high-priority signals.

User profile:
- Skills: ${(context?.skills || []).join(", ") || "Not provided"}
- Interests: ${(context?.interests || []).join(", ") || "Not provided"}
- Preferences: ${(context?.preferences || []).join(", ") || "Not provided"}
- Experience: ${context?.experience || "Not provided"}
- General field in mind: ${context?.targetField || "None"}
- Target role/path in mind: ${context?.targetCareer || "None"}

Return ONLY valid JSON in this exact shape:
{
  "recommendations": [
    {
      "title": "...",
      "match": 78,
      "reason": "...",
      "nextStep": "...",
      "matchExplanation": "...",
      "fitConnections": ["...", "..."],
      "requiredSkills": ["...", "..."],
      "learningPath": ["...", "..."],
      "certifications": ["...", "..."],
      "preparationSteps": ["...", "..."],
      "responsibilities": ["...", "..."],
      "dailyTasks": ["...", "..."],
      "workEnvironment": "...",
      "realisticExpectations": ["...", "..."]
    }
  ],
  "specializationGuidance": [
    {
      "specialization": "...",
      "fitReason": "...",
      "firstSteps": ["...", "..."]
    }
  ]
}

Rules:
- match must be an integer between 50 and 99.
- reason should be specific, not generic.
- matchExplanation must directly connect the user's skills, interests, preferences, experience, and target role (if provided) to the recommendation.
- fitConnections must include 3-5 concrete links from the user profile to this role.
- requiredSkills should have 4-6 specific role-relevant skills.
- learningPath should have 3-5 sequenced learning actions.
- certifications should have 1-3 practical certifications or training options (if applicable).
- preparationSteps should have 3-5 concrete, actionable career-prep steps.
- responsibilities should have 4-6 realistic core responsibilities.
- dailyTasks should have 4-6 realistic day-to-day activities.
- workEnvironment should clearly describe where/how work is done.
- realisticExpectations should have 3-5 practical expectations (pace, pressure, collaboration, growth).
- If a broad field is provided (for example Engineering, Healthcare, Business), include 2-4 best-fit specializations for that field in specializationGuidance.
- specialization fitReason should be specific to the user profile.
- firstSteps should include 2-4 concrete actions to test or enter that specialization.
- If no broad field is provided, you may return specializationGuidance as an empty array.
- No markdown and no code fences.`;
}

export async function POST(request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Missing GEMINI_API_KEY." }, { status: 500 });
    }

    const body = await request.json();
    const feature = body?.feature || "general";
    const prompt = String(body?.prompt || "").trim();
    const context = body?.context || {};
    const history = Array.isArray(body?.history) ? body.history.slice(-12) : [];

    const genAI = new GoogleGenerativeAI(apiKey);
    const primaryModel = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const fallbackModels = (process.env.GEMINI_MODEL_FALLBACKS || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    const modelsToTry = [primaryModel, ...fallbackModels];

    const generateWithFallback = async (promptText) => {
      let lastError = null;

      for (const modelName of modelsToTry) {
        try {
          const model = genAI.getGenerativeModel({ model: modelName });
          const result = await model.generateContent(promptText);
          return result.response.text();
        } catch (error) {
          lastError = error;
          if (!isQuotaError(error)) {
            throw error;
          }
        }
      }

      throw lastError;
    };

    if (feature === "assessment_recommendations") {
      const raw = await generateWithFallback(assessmentPrompt(context));
      const parsed = parseRecommendations(raw);
      const recommendations = parsed.recommendations;
      const specializationGuidance = parsed.specializationGuidance;

      if (!recommendations.length) {
        return NextResponse.json(
          {
            recommendations: [
              {
                title: "Operations Coordinator",
                match: 72,
                reason: "Your profile indicates strong fit for structured planning, teamwork, and process execution.",
                nextStep: "Build skills in workflow optimization, reporting, and stakeholder communication.",
                matchExplanation: "Your coordination-oriented skills, structured work preferences, and cross-team interest align with planning and execution-heavy operations work.",
                fitConnections: [
                  "You selected structured workflows and team collaboration.",
                  "Your strengths point to planning and coordination tasks.",
                  "Your profile indicates comfort with process-focused environments.",
                ],
                requiredSkills: [
                  "Process mapping",
                  "Stakeholder communication",
                  "Spreadsheet reporting",
                  "Task prioritization",
                  "Cross-team coordination",
                ],
                learningPath: [
                  "Learn workflow mapping fundamentals and document one real process.",
                  "Practice KPI tracking in spreadsheets with weekly reporting templates.",
                  "Shadow or simulate cross-functional project coordination scenarios.",
                ],
                certifications: [
                  "Google Project Management Certificate",
                  "Lean Six Sigma Yellow Belt",
                ],
                preparationSteps: [
                  "Build a portfolio with 2 process-improvement case studies.",
                  "Create a resume section focused on operational outcomes and metrics.",
                  "Apply to coordinator roles and tailor each application to workflow ownership.",
                ],
                responsibilities: [
                  "Coordinate timelines and task ownership across teams.",
                  "Track operational KPIs and report progress to stakeholders.",
                  "Document workflows and propose efficiency improvements.",
                ],
                dailyTasks: [
                  "Review project trackers and update task status.",
                  "Facilitate short alignment meetings with cross-functional teams.",
                  "Prepare weekly operational reports and action items.",
                ],
                workEnvironment: "Mostly office or hybrid setup with frequent collaboration across departments and tools.",
                realisticExpectations: [
                  "You will manage competing priorities and shifting deadlines.",
                  "Success depends on communication clarity and follow-through.",
                  "Early growth comes from owning small process improvements.",
                ],
              },
              {
                title: "Customer Success Specialist",
                match: 70,
                reason: "Your strengths align with people-focused problem solving and relationship building.",
                nextStep: "Practice active listening, account planning, and service recovery scenarios.",
                matchExplanation: "Your profile emphasizes people-facing preferences, communication strengths, and practical problem solving, which are central to customer success outcomes.",
                fitConnections: [
                  "You selected people-facing and collaborative work preferences.",
                  "Your communication and service-oriented skills map to client success roles.",
                  "Your interests support relationship-based and impact-driven work.",
                ],
                requiredSkills: [
                  "Client communication",
                  "Problem diagnosis",
                  "Relationship management",
                  "CRM usage",
                  "Presentation skills",
                ],
                learningPath: [
                  "Learn customer lifecycle stages and success metrics.",
                  "Practice handling common customer objections and escalation cases.",
                  "Run mock quarterly business review presentations.",
                ],
                certifications: [
                  "HubSpot Customer Success Certification",
                  "Salesforce Trailhead Customer Success tracks",
                ],
                preparationSteps: [
                  "Document customer-facing achievements with measurable outcomes.",
                  "Prepare case-based interview answers for retention and upsell scenarios.",
                  "Target companies with structured onboarding and growth programs.",
                ],
                responsibilities: [
                  "Own customer onboarding and adoption milestones.",
                  "Monitor account health and reduce churn risk.",
                  "Coordinate with product and support teams to resolve issues.",
                ],
                dailyTasks: [
                  "Run check-in calls and follow-up action plans.",
                  "Review usage data and identify at-risk accounts.",
                  "Escalate blockers and document outcomes in CRM tools.",
                ],
                workEnvironment: "Client-facing role in hybrid or remote settings with frequent meetings and cross-team coordination.",
                realisticExpectations: [
                  "You will handle urgent requests and changing priorities.",
                  "Strong empathy and boundary-setting are both essential.",
                  "Performance is often measured by retention and satisfaction metrics.",
                ],
              },
              {
                title: "Program Support Officer",
                match: 68,
                reason: "Your preferences suggest a good fit for mission-driven coordination and delivery roles.",
                nextStep: "Develop project tracking, documentation, and cross-functional collaboration skills.",
                matchExplanation: "Your profile shows alignment with mission-oriented work, structured execution, and collaborative support responsibilities common in program delivery roles.",
                fitConnections: [
                  "You indicated preference for organized and impact-oriented work.",
                  "Your selected skills include coordination and communication strengths.",
                  "Your interests support service-focused program environments.",
                ],
                requiredSkills: [
                  "Program administration",
                  "Documentation",
                  "Calendar and logistics planning",
                  "Data entry and reporting",
                  "Team collaboration",
                ],
                learningPath: [
                  "Build competency in project tracking tools and status reporting.",
                  "Practice writing concise program updates and stakeholder briefs.",
                  "Contribute to a volunteer or community program operations workflow.",
                ],
                certifications: [
                  "Google Data Analytics (foundational modules)",
                  "PMI Project Management Ready",
                ],
                preparationSteps: [
                  "Create templates for meeting notes, timelines, and action logs.",
                  "Highlight mission-oriented coordination experience on your CV.",
                  "Apply to entry-level program and operations support roles in target sectors.",
                ],
                responsibilities: [
                  "Support program planning, tracking, and reporting routines.",
                  "Coordinate schedules, logistics, and stakeholder communication.",
                  "Maintain clean records and compliance documentation.",
                ],
                dailyTasks: [
                  "Update project trackers and timeline dashboards.",
                  "Prepare meeting agendas, notes, and follow-up actions.",
                  "Compile performance or participation reports.",
                ],
                workEnvironment: "Structured office, nonprofit, education, or public-service settings with recurring coordination tasks.",
                realisticExpectations: [
                  "Workload can spike around reporting or program deadlines.",
                  "Attention to detail is critical for documentation quality.",
                  "Growth comes from reliability and ownership of recurring processes.",
                ],
              },
            ],
            specializationGuidance: [
              {
                specialization: "Operations and Process Improvement",
                fitReason: "Your profile shows strong fit for structured workflows, coordination, and measurable process outcomes.",
                firstSteps: [
                  "Map one real workflow and identify two bottlenecks.",
                  "Build a simple KPI tracker for weekly process performance.",
                ],
              },
              {
                specialization: "Customer Operations",
                fitReason: "Your communication and service-oriented strengths align with customer success and service delivery pathways.",
                firstSteps: [
                  "Practice handling customer scenarios and documenting resolutions.",
                  "Learn a CRM workflow and build a mock account health report.",
                ],
              },
            ],
          },
          { status: 200 }
        );
      }

      return NextResponse.json({ recommendations, specializationGuidance }, { status: 200 });
    }

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required." }, { status: 400 });
    }

    if (feature === "saved_compare") {
      const raw = await generateWithFallback(savedComparisonPrompt(prompt, context));
      const comparison = parseSavedComparison(raw) || buildFallbackSavedComparison(context);
      const answer = [comparison.overview, comparison.recommendedFocus?.reason]
        .filter(Boolean)
        .join("\n\n");

      return NextResponse.json({ answer, comparison }, { status: 200 });
    }

    const enrichedPrompt = `You are the AI advisor for the MyCareer platform.
Feature: ${feature}
Context: ${JSON.stringify(context)}
  Conversation history: ${JSON.stringify(history)}
User prompt: ${prompt}

Provide practical, concise advice in natural conversational paragraphs.
Use bullet points only if the user explicitly asks for a list.`;

    const answer = (await generateWithFallback(enrichedPrompt))?.trim();

    return NextResponse.json({ answer: answer || "I could not generate a response right now." }, { status: 200 });
  } catch (error) {
    if (isQuotaError(error)) {
      const rawMessage = String(error?.message || "");
      const retryAfterSeconds = parseRetrySeconds(rawMessage);

      return NextResponse.json(
        {
          error:
            "Gemini quota exceeded for this project/key. Enable billing or use a key/project with available quota, then retry.",
          code: "quota_exceeded",
          retryAfterSeconds,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(retryAfterSeconds),
          },
        }
      );
    }

    if (isModelNotFoundError(error)) {
      return NextResponse.json(
        {
          error:
            "The configured Gemini model is unavailable for this key/project. Update GEMINI_MODEL (and optional GEMINI_MODEL_FALLBACKS) to currently supported models.",
          code: "model_unavailable",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: error?.message || "Failed to generate AI response." },
      { status: 500 }
    );
  }
}
