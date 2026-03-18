"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AIChatCard from "../components/AIChatCard";
import { normalizeRecommendations, saveGeneratedResults } from "../lib/resultsStorage";

const ASSESSMENT_DRAFT_KEY = "mycareer_assessment_draft_v1";

const skillOptions = [
  "Problem Solving",
  "Advanced spreadsheet modeling",
  "Public speaking",
  "Negotiation and conflict resolution",
  "Clinical observation",
  "Patient communication",
  "Lesson planning",
  "Classroom facilitation",
  "Inventory and operations control",
  "Quality assurance",
  "Mechanical troubleshooting",
  "Electrical safety awareness",
  "Legal research",
  "Policy drafting",
  "Content strategy",
  "Digital campaign planning",
  "Writing & Communication",
  "Teaching & Mentoring",
  "Healthcare Support",
  "Sales & Negotiation",
  "Financial Analysis",
  "Project Coordination",
  "Creative Design",
  "Hands-on Technical Work",
  "Programming",
  "Data Analysis",
  "Research",
  "Leadership",
  "Customer Service",
];

const experienceOptions = ["Entry Level", "1-3 Years", "3-5 Years", "5+ Years"];

const targetFieldOptions = [
  "None",
  "Engineering",
  "Healthcare",
  "Business",
  "Finance & Accounting",
  "Education",
  "Law & Public Policy",
  "Design & Creative Arts",
  "Skilled Trades",
  "Technology & Data",
  "Hospitality & Tourism",
  "Logistics & Supply Chain",
  "Public Service",
];

const interestOptions = [
  "Technology & Engineering",
  "Business",
  "Finance & Accounting",
  "Law & Public Policy",
  "Design & Creative Arts",
  "Media & Marketing",
  "Research & Science",
  "Healthcare",
  "Education",
  "Skilled Trades",
  "Hospitality & Tourism",
  "Logistics & Supply Chain",
  "Public Service",
  "Environment & Sustainability",
  "Construction & Infrastructure",
  "Human Resources & Talent",
  "Defense & Security",
  "Nonprofit & Community Impact",
];

const preferences = [
  "Remote-friendly",
  "Team collaboration",
  "Fast-paced",
  "Structured workflows",
  "High impact",
  "Creative freedom",
  "People-facing work",
  "Independent work",
  "Field-based work",
  "Predictable schedule",
  "Travel opportunities",
  "Long-term job stability",
  "High earning potential",
  "Purpose-driven work",
  "Hands-on physical activity",
  "Low-stress environment",
  "Clear promotion pathway",
];

const followUps = [
  "Do you prefer hands-on practical work, analytical work, or creative work?",
  "How important is salary growth vs flexibility?",
  "Do you enjoy serving people directly, building products, or solving operational problems?",
];

function ToggleChip({ label, isActive, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full border px-3 py-2 text-left text-sm font-medium transition active:scale-[0.98] ${
        isActive
          ? "border-black bg-black text-white"
          : "border-zinc-500 bg-white text-zinc-950 hover:bg-zinc-100"
      }`}
    >
      {label}
    </button>
  );
}

export default function AssessmentPage() {
  const optionGridClass = "grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3";

  const [selectedSkills, setSelectedSkills] = useState([]);
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [selectedPreferences, setSelectedPreferences] = useState([]);
  const [selectedExperience, setSelectedExperience] = useState("");
  const [selectedTargetField, setSelectedTargetField] = useState("None");
  const [customTargetField, setCustomTargetField] = useState("");
  const [customSkills, setCustomSkills] = useState("");
  const [customInterests, setCustomInterests] = useState("");
  const [customPreferences, setCustomPreferences] = useState("");
  const [customExperience, setCustomExperience] = useState("");
  const [hasGenerated, setHasGenerated] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState("");
  const [aiRecommendations, setAiRecommendations] = useState([]);

  const parseCustomList = (value) =>
    String(value || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(ASSESSMENT_DRAFT_KEY);
      if (!raw) {
        return;
      }

      const draft = JSON.parse(raw);
      setSelectedSkills(Array.isArray(draft.selectedSkills) ? draft.selectedSkills : []);
      setSelectedInterests(Array.isArray(draft.selectedInterests) ? draft.selectedInterests : []);
      setSelectedPreferences(Array.isArray(draft.selectedPreferences) ? draft.selectedPreferences : []);
      setSelectedExperience(draft.selectedExperience || "");
      setSelectedTargetField(draft.selectedTargetField || "None");
      setCustomTargetField(draft.customTargetField || "");
      setCustomSkills(draft.customSkills || "");
      setCustomInterests(draft.customInterests || "");
      setCustomPreferences(draft.customPreferences || "");
      setCustomExperience(draft.customExperience || "");
    } catch {
      window.localStorage.removeItem(ASSESSMENT_DRAFT_KEY);
    }
  }, []);

  useEffect(() => {
    const payload = {
      selectedSkills,
      selectedInterests,
      selectedPreferences,
      selectedExperience,
      selectedTargetField,
      customTargetField,
      customSkills,
      customInterests,
      customPreferences,
      customExperience,
    };

    window.localStorage.setItem(ASSESSMENT_DRAFT_KEY, JSON.stringify(payload));
  }, [
    selectedSkills,
    selectedInterests,
    selectedPreferences,
    selectedExperience,
    selectedTargetField,
    customTargetField,
    customSkills,
    customInterests,
    customPreferences,
    customExperience,
  ]);

  const toggleListValue = (value, setter) => {
    setter((previous) =>
      previous.includes(value)
        ? previous.filter((item) => item !== value)
        : [...previous, value]
    );
  };

  const handleGenerateResults = async () => {
    setHasGenerated(true);
    setAnalysisLoading(true);
    setAnalysisError("");

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          feature: "assessment_recommendations",
          context: {
            skills: [...selectedSkills, ...parseCustomList(customSkills)],
            interests: [...selectedInterests, ...parseCustomList(customInterests)],
            preferences: [...selectedPreferences, ...parseCustomList(customPreferences)],
            experience: [selectedExperience, customExperience.trim()].filter(Boolean).join(" | "),
            targetField: customTargetField.trim() || selectedTargetField,
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Unable to generate recommendations right now.");
      }

      const normalized = normalizeRecommendations(Array.isArray(data?.recommendations) ? data.recommendations : []);
      setAiRecommendations(normalized);
      saveGeneratedResults(normalized, {
        targetField: customTargetField.trim() || selectedTargetField,
        specializationGuidance: Array.isArray(data?.specializationGuidance) ? data.specializationGuidance : [],
      });
    } catch (error) {
      setAnalysisError(error.message || "Unable to generate recommendations right now.");
      setAiRecommendations([]);
    } finally {
      setAnalysisLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Assessment</p>
        <h1 className="text-5xl font-semibold">Career Assessment</h1>
        <p className="max-w-3xl text-sm text-zinc-700">
          Complete your profile and let AI analyze your strengths, interests, and preferences across many industries in real time.
        </p>
      </section>

      <section className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-12">
          <article className="space-y-4 border border-zinc-400 bg-zinc-100 p-6">
            <h2 className="text-3xl font-semibold">1. Skills</h2>
            <p className="text-sm text-zinc-700">Select all skills that best describe your current strengths.</p>
            <div className={optionGridClass}>
              {skillOptions.map((item) => (
                <ToggleChip
                  key={item}
                  label={item}
                  isActive={selectedSkills.includes(item)}
                  onClick={() => toggleListValue(item, setSelectedSkills)}
                />
              ))}
            </div>
            <label className="block space-y-1">
              <span className="text-sm font-semibold text-zinc-800">Add your own skills (comma separated)</span>
              <input
                type="text"
                value={customSkills}
                onChange={(event) => setCustomSkills(event.target.value)}
                className="w-full border border-zinc-400 bg-white px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-700"
                placeholder="Example: Budget planning, public speaking, inventory control"
              />
            </label>
          </article>

          <article className="space-y-4 border border-zinc-400 bg-zinc-100 p-6">
            <h2 className="text-3xl font-semibold">2. Experience</h2>
            <p className="text-sm text-zinc-700">Choose your current experience level.</p>
            <div className={optionGridClass}>
              {experienceOptions.map((item) => (
                <ToggleChip
                  key={item}
                  label={item}
                  isActive={selectedExperience === item}
                  onClick={() => setSelectedExperience((previous) => (previous === item ? "" : item))}
                />
              ))}
            </div>
            <label className="block space-y-1">
              <span className="text-sm font-semibold text-zinc-800">Add your own experience details</span>
              <textarea
                value={customExperience}
                onChange={(event) => setCustomExperience(event.target.value)}
                rows={3}
                className="w-full resize-y border border-zinc-400 bg-white px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-700"
                placeholder="Example: 2 years in retail operations, volunteer teaching, internship in hospital admin"
              />
            </label>
          </article>

          <article className="space-y-4 border border-zinc-400 bg-zinc-100 p-6">
            <h2 className="text-3xl font-semibold">3. Interests</h2>
            <p className="text-sm text-zinc-700">Choose the industries and domains that excite you most.</p>
            <div className={optionGridClass}>
              {interestOptions.map((item) => (
                <ToggleChip
                  key={item}
                  label={item}
                  isActive={selectedInterests.includes(item)}
                  onClick={() => toggleListValue(item, setSelectedInterests)}
                />
              ))}
            </div>
            <label className="block space-y-1">
              <span className="text-sm font-semibold text-zinc-800">Add your own interests (comma separated)</span>
              <input
                type="text"
                value={customInterests}
                onChange={(event) => setCustomInterests(event.target.value)}
                className="w-full border border-zinc-400 bg-white px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-700"
                placeholder="Example: Event management, social impact, wildlife conservation"
              />
            </label>
          </article>

          <article className="space-y-4 border border-zinc-400 bg-zinc-100 p-6">
            <h2 className="text-3xl font-semibold">4. Field you want to explore (optional)</h2>
            <p className="text-sm text-zinc-700">
              Use this only when you know a broad field (for example, Engineering) but not the exact career yet.
              If you already know your target career, leave this as <span className="font-semibold">None</span>.
            </p>
            <div className={optionGridClass}>
              {targetFieldOptions.map((item) => (
                <ToggleChip
                  key={item}
                  label={item}
                  isActive={selectedTargetField === item}
                  onClick={() => setSelectedTargetField(item)}
                />
              ))}
            </div>
            <label className="block space-y-1">
              <span className="text-sm font-semibold text-zinc-800">Add a custom field (optional)</span>
              <input
                type="text"
                value={customTargetField}
                onChange={(event) => setCustomTargetField(event.target.value)}
                className="w-full border border-zinc-400 bg-white px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-700"
                placeholder="Example: Environmental Engineering, Product Design, Health Informatics"
              />
            </label>
          </article>

          <article className="space-y-4 border border-zinc-400 bg-zinc-100 p-6">
            <h2 className="text-3xl font-semibold">5. Work Preferences</h2>
            <p className="text-sm text-zinc-700">Tell the AI what type of work environment and growth style you prefer.</p>
            <div className={optionGridClass}>
              {preferences.map((item) => (
                <ToggleChip
                  key={item}
                  label={item}
                  isActive={selectedPreferences.includes(item)}
                  onClick={() => toggleListValue(item, setSelectedPreferences)}
                />
              ))}
            </div>
            <label className="block space-y-1">
              <span className="text-sm font-semibold text-zinc-800">Add your own work preferences (comma separated)</span>
              <input
                type="text"
                value={customPreferences}
                onChange={(event) => setCustomPreferences(event.target.value)}
                className="w-full border border-zinc-400 bg-white px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-700"
                placeholder="Example: Outdoor work, client-facing role, flexible shifts"
              />
            </label>
          </article>

          <article className="space-y-4 border border-zinc-300 bg-gradient-to-br from-white to-zinc-100 p-6 text-zinc-900">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Profile Analysis</p>
            <h3 className="text-3xl font-semibold">Analyzing your profile…</h3>
            <p className="text-sm text-zinc-700">
              The system weighs skills, interests, and preferences to estimate role compatibility and highlight opportunities.
            </p>
            <ul className="space-y-1 text-sm text-zinc-700">
              {followUps.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
            <div className="pt-4">
              <button
                type="button"
                onClick={handleGenerateResults}
                disabled={analysisLoading}
                className="border border-black bg-white px-5 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100 active:scale-[0.98]"
              >
                {analysisLoading ? "Generating..." : "Generate Results"}
              </button>
            </div>
          </article>

          {hasGenerated ? (
            <article className="space-y-4 border border-zinc-400 bg-zinc-100 p-6">
              <h2 className="text-3xl font-semibold">Generated recommendations</h2>
              <p className="text-sm text-zinc-700">These recommendations are generated by Gemini using your selected skills, experience, interests, and preferences.</p>

              {analysisError ? <p className="text-sm text-red-700">{analysisError}</p> : null}

              {aiRecommendations.length ? (
                <div className="space-y-3">
                  {aiRecommendations.map((career, index) => (
                    <div key={`${career.title}-${index}`} className="space-y-1 border border-zinc-300 bg-zinc-50 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-lg font-semibold">#{index + 1} {career.title}</p>
                        <p className="text-sm font-semibold">Match: {career.match}%</p>
                      </div>
                      <div className="text-sm text-zinc-700">{career.reason}</div>
                      <div className="text-sm text-zinc-700">Next step: {career.nextStep}</div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <Link
                          href="/results"
                          className="border border-zinc-700 bg-white px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100 active:scale-[0.98]"
                        >
                          Open Results Dashboard
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-zinc-700">No recommendation data is available yet.</p>
              )}
            </article>
          ) : null}
        </div>

        <AIChatCard
          title="Career Guidance Assistant"
          heading="Ask your career advisor"
          description="Get guidance while filling the assessment. The assistant can clarify questions and suggest what to answer next."
          suggestions={[
            "Is this career good for introverts?",
            "What if I improve my programming skills?",
            "How long does it take to qualify for this career?",
          ]}
          feature="assessment_chat"
          context={{
            skills: [...selectedSkills, ...parseCustomList(customSkills)],
            interests: [...selectedInterests, ...parseCustomList(customInterests)],
            preferences: [...selectedPreferences, ...parseCustomList(customPreferences)],
            experience: [selectedExperience, customExperience.trim()].filter(Boolean).join(" | "),
            targetField: customTargetField.trim() || selectedTargetField,
          }}
            buttonLabel="Send"
          placeholder="Ask about your assessment choices..."
        />
      </section>
    </div>
  );
}
