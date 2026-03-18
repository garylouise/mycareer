"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AIChatCard from "../components/AIChatCard";
import { requestAiResponse } from "../lib/aiClient";
import { getSavedCareersForCurrentUser, removeSavedCareerForCurrentUser } from "../lib/savedCareersClient";

export default function SavedPage() {
  const [savedCareers, setSavedCareers] = useState([]);
  const [isLoadingSaved, setIsLoadingSaved] = useState(true);
  const [savedError, setSavedError] = useState("");
  const [compareAnswer, setCompareAnswer] = useState("");
  const [compareResult, setCompareResult] = useState(null);
  const [compareError, setCompareError] = useState("");
  const [isComparing, setIsComparing] = useState(false);
  const [removingSlug, setRemovingSlug] = useState("");
  const hasSavedCareers = savedCareers.length > 0;
  const highestAlignment = hasSavedCareers ? [...savedCareers].sort((a, b) => b.match - a.match)[0] : null;
  const topCareerByMatch = hasSavedCareers ? [...savedCareers].sort((a, b) => b.match - a.match)[0] : null;
  const topCareerByConfidence = hasSavedCareers ? [...savedCareers].sort((a, b) => b.confidence - a.confidence)[0] : null;
  const getSkillsMatch = (career) => {
    const skillsValue = Number(career?.breakdown?.skills);
    if (Number.isFinite(skillsValue)) {
      return Math.max(0, Math.min(100, Math.round(skillsValue)));
    }

    const matchValue = Number(career?.match);
    return Number.isFinite(matchValue) ? Math.max(0, Math.min(100, Math.round(matchValue))) : 0;
  };

  const getCareerHref = (career) => {
    const existingSlug = String(career?.slug || "").trim();
    if (existingSlug) {
      return `/careers/${existingSlug}`;
    }

    const fallbackSlug = String(career?.title || "career-path")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 80);

    return `/careers/${fallbackSlug}`;
  };

  const getSalaryInsight = (career) => {
    const salary = String(career?.salaryRange || "Varies by role and location");
    const match = Number(career?.match || 0);
    const gapsCount = Array.isArray(career?.gaps) ? career.gaps.length : 0;
    const readinessTone =
      match >= 80 ? "high-readiness" : match >= 65 ? "moderate-readiness" : "growth-stage";

    const readinessNote =
      readinessTone === "high-readiness"
        ? "Your current profile is close to salary-earning expectations for this path."
        : readinessTone === "moderate-readiness"
        ? "You are within reach of this pay band if you close the top skill gaps."
        : "Expect to enter the range gradually as you build stronger role-specific evidence.";

    const gapNote =
      gapsCount > 0
        ? `Priority: close ${Math.min(gapsCount, 2)} key gap${gapsCount > 1 ? "s" : ""} to improve compensation potential.`
        : "No major skill gaps were captured for this path, which supports stronger pay progression.";

    return {
      label: salary,
      detail: `${readinessNote} ${gapNote}`,
    };
  };

  const getOutlookInsight = (career) => {
    const outlook = String(career?.outlook || "Depends on industry and region");
    const confidenceScore = Math.round((Number(career?.confidence || 0) || 0) * 100);
    const confidenceNote =
      confidenceScore >= 70
        ? "Your fit signal is stable, so this outlook is more dependable for planning."
        : "Use this outlook as directional guidance and validate with role-specific market checks.";

    return {
      label: outlook,
      detail: `${confidenceNote} Focus on regional demand and entry-role availability before committing.`,
    };
  };

  const getStrengthInsight = (career) => {
    const topStrength = (career?.strengths || [])[0] || "No key strength captured";
    const match = Number(career?.match || 0);
    const detail =
      match >= 75
        ? "This strength is already contributing meaningfully to your fit score in this role."
        : "This is a useful anchor strength, but it needs stronger evidence to lift your fit score.";

    return {
      label: topStrength,
      detail,
    };
  };

  const getGapInsight = (career) => {
    const topGap = (career?.gaps || [])[0] || "No critical gap captured";
    const requiredSkills = Array.isArray(career?.requiredSkills) ? career.requiredSkills.length : 0;
    const detail =
      requiredSkills >= 4
        ? `Closing this gap should improve your competitiveness across ${Math.min(requiredSkills, 6)} core role skills.`
        : "Closing this gap should increase your interview readiness and day-one confidence.";

    return {
      label: topGap,
      detail,
    };
  };

  useEffect(() => {
    const loadSavedCareers = async () => {
      setIsLoadingSaved(true);
      setSavedError("");

      try {
        const careers = await getSavedCareersForCurrentUser();
        setSavedCareers(Array.isArray(careers) ? careers : []);
      } catch (error) {
        setSavedError(error.message || "Unable to load saved careers.");
        setSavedCareers([]);
      } finally {
        setIsLoadingSaved(false);
      }
    };

    loadSavedCareers();
  }, []);

  const handleCompareWithAi = async (career) => {
    setIsComparing(true);
    setCompareError("");
    setCompareResult(null);

    try {
      const data = await requestAiResponse({
        feature: "saved_compare",
        prompt: `Compare my saved options and explain where ${career?.title || "I"} should focus next.`,
        context: {
          selectedCareer: career
            ? {
                title: career.title,
                match: career.match,
                gaps: career.gaps,
              }
            : null,
          savedCareers,
        },
      });
      setCompareAnswer(data.answer || "No comparison returned.");
      setCompareResult(data.comparison || null);
    } catch (error) {
      setCompareError(error.message || "Unable to compare right now.");
    } finally {
      setIsComparing(false);
    }
  };

  const handleRemoveSavedCareer = async (slug) => {
    setRemovingSlug(slug);
    setSavedError("");

    try {
      const updated = await removeSavedCareerForCurrentUser(slug);
      setSavedCareers(updated);
    } catch (error) {
      setSavedError(error.message || "Unable to remove saved career.");
    } finally {
      setRemovingSlug("");
    }
  };

  return (
    <div className="space-y-12">
      <section className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Saved Careers</p>
        <h1 className="text-5xl font-semibold">Your saved paths</h1>
        <p className="max-w-3xl text-sm text-zinc-700">
          Review bookmarked careers, compare options, and see which one has the strongest long-term AI alignment.
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {savedError ? <p className="text-sm text-red-700">{savedError}</p> : null}
          {isLoadingSaved ? <p className="text-sm text-zinc-700">Loading saved careers...</p> : null}

          {hasSavedCareers ? savedCareers.map((career, index) => (
            <article key={career.slug} className="space-y-4 border border-zinc-300 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Saved #{index + 1}</p>
                  <h2 className="text-3xl font-semibold">{career.title}</h2>
                </div>
                <div className="border border-zinc-500 px-4 py-2 text-sm font-semibold">Match: {career.match}%</div>
              </div>
              <p className="text-sm text-zinc-700">{career.summary}</p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href={getCareerHref(career)}
                  className="border border-black bg-black px-4 py-2 text-sm font-semibold text-white"
                >
                  Open Details
                </Link>
                <button
                  type="button"
                  onClick={() => handleCompareWithAi(career)}
                  disabled={isComparing}
                  className="border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-800 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  Compare with AI
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveSavedCareer(career.slug)}
                  disabled={removingSlug === career.slug}
                  className="border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-800 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {removingSlug === career.slug ? "Removing..." : "Remove"}
                </button>
              </div>
            </article>
          )) : (
            <article className="space-y-4 border border-zinc-300 bg-white p-6">
              <h2 className="text-3xl font-semibold">No saved careers yet</h2>
              <p className="text-sm text-zinc-700">
                Save careers from your results dashboard to compare them here.
              </p>
              <Link
                href="/results"
                className="inline-flex border border-black bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98]"
              >
                Browse Results
              </Link>
            </article>
          )}

          <article className="space-y-5 border border-zinc-300 bg-white p-6">
            <h2 className="text-3xl font-semibold">AI comparison overview</h2>
            {hasSavedCareers ? (
              <div className="space-y-4">
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="space-y-1 border border-zinc-300 bg-zinc-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Highest match advantage</p>
                    <p className="text-sm text-zinc-700">
                      <span className="font-semibold">{topCareerByMatch?.title}</span> currently leads with a match score of {topCareerByMatch?.match}%.
                    </p>
                    <p className="text-sm text-zinc-700">This option is strongest for immediate alignment with your current profile signals.</p>
                  </div>

                  <div className="space-y-1 border border-zinc-300 bg-zinc-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Most stable fit signal</p>
                    <p className="text-sm text-zinc-700">
                      <span className="font-semibold">{topCareerByConfidence?.title}</span> has the highest confidence score at {Math.round((topCareerByConfidence?.confidence || 0) * 100)}%.
                    </p>
                    <p className="text-sm text-zinc-700">This option appears more consistent with your full assessment pattern.</p>
                  </div>
                </div>

                <div className="space-y-3 border border-zinc-300 bg-zinc-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Career-to-career comparison</p>
                  <div className="overflow-x-auto">
                    <table className="min-w-full border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-zinc-300 text-left">
                          <th className="px-3 py-2 font-semibold text-zinc-700">Career</th>
                          <th className="px-3 py-2 font-semibold text-zinc-700">Skills Match</th>
                          <th className="px-3 py-2 font-semibold text-zinc-700">Salary</th>
                          <th className="px-3 py-2 font-semibold text-zinc-700">Job Outlook</th>
                          <th className="px-3 py-2 font-semibold text-zinc-700">Top Strength</th>
                          <th className="px-3 py-2 font-semibold text-zinc-700">Top Gap</th>
                        </tr>
                      </thead>
                      <tbody>
                        {savedCareers.map((career) => {
                          const skillsMatch = getSkillsMatch(career);
                          const salaryInsight = getSalaryInsight(career);
                          const outlookInsight = getOutlookInsight(career);
                          const strengthInsight = getStrengthInsight(career);
                          const gapInsight = getGapInsight(career);
                          return (
                            <tr key={career.slug} className="border-b border-zinc-200 align-top">
                              <td className="px-3 py-3">
                                <p className="font-semibold text-zinc-900">{career.title}</p>
                                <p className="text-xs text-zinc-600">Overall match: {career.match}%</p>
                              </td>
                              <td className="px-3 py-3">
                                <p className="text-sm font-semibold text-zinc-900">{skillsMatch}%</p>
                                <div className="mt-1 h-2 w-28 bg-zinc-300">
                                  <div className="h-2 bg-zinc-700" style={{ width: `${skillsMatch}%` }} />
                                </div>
                              </td>
                              <td className="px-3 py-3">
                                <p className="text-sm font-semibold text-zinc-900">{salaryInsight.label}</p>
                                <p className="mt-1 text-xs leading-5 text-zinc-600">{salaryInsight.detail}</p>
                              </td>
                              <td className="px-3 py-3">
                                <p className="text-sm font-semibold text-zinc-900">{outlookInsight.label}</p>
                                <p className="mt-1 text-xs leading-5 text-zinc-600">{outlookInsight.detail}</p>
                              </td>
                              <td className="px-3 py-3">
                                <p className="text-sm font-semibold text-zinc-900">{strengthInsight.label}</p>
                                <p className="mt-1 text-xs leading-5 text-zinc-600">{strengthInsight.detail}</p>
                              </td>
                              <td className="px-3 py-3">
                                <p className="text-sm font-semibold text-zinc-900">{gapInsight.label}</p>
                                <p className="mt-1 text-xs leading-5 text-zinc-600">{gapInsight.detail}</p>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-zinc-700">Comparison data will appear here after you save at least two careers.</p>
            )}

            <button
              type="button"
              onClick={() => handleCompareWithAi(savedCareers[0])}
              disabled={isComparing || savedCareers.length < 2}
              className="border border-zinc-700 bg-white px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isComparing ? "Comparing..." : "Compare with AI"}
            </button>

            {savedCareers.length < 2 ? (
              <p className="text-xs text-zinc-600">Save at least two careers to run a career-to-career AI comparison.</p>
            ) : null}

            {compareError ? <p className="text-sm text-red-700">{compareError}</p> : null}
            {compareResult ? (
              <div className="space-y-4">
                <div className="border border-zinc-300 bg-zinc-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Summary</p>
                  <p className="mt-2 text-sm leading-7 text-zinc-700">{compareResult.overview}</p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <article className="space-y-2 border border-zinc-300 bg-white p-4">
                    <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Best next focus</p>
                    <p className="text-sm font-semibold text-zinc-900">{compareResult.recommendedFocus?.careerTitle || "No recommendation yet"}</p>
                    <p className="text-sm leading-6 text-zinc-700">{compareResult.recommendedFocus?.reason || "Save more careers to unlock an evidence-based recommendation."}</p>
                  </article>
                  <article className="space-y-2 border border-zinc-300 bg-white p-4">
                    <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Decision lens</p>
                    <p className="text-sm leading-6 text-zinc-700">{compareResult.decisionLens || "Compare readiness, growth potential, and your current strengths before choosing."}</p>
                  </article>
                </div>

                {(compareResult.careerSnapshots || []).length ? (
                  <div className="space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Career-by-career snapshots</p>
                    <div className="grid gap-3 md:grid-cols-2">
                      {(compareResult.careerSnapshots || []).map((item) => (
                        <article key={item.careerTitle} className="space-y-3 border border-zinc-300 bg-white p-4">
                          <h3 className="text-lg font-semibold text-zinc-900">{item.careerTitle}</h3>
                          <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-zinc-700 marker:text-zinc-500">
                            {(item.keyPoints || []).map((point) => (
                              <li key={point}>{point}</li>
                            ))}
                          </ul>
                        </article>
                      ))}
                    </div>
                  </div>
                ) : null}

                {(compareResult.tradeoffs || []).length ? (
                  <div className="space-y-2 border border-zinc-300 bg-white p-4">
                    <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Key trade-offs</p>
                    <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-zinc-700 marker:text-zinc-500">
                      {(compareResult.tradeoffs || []).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {(compareResult.actionPlan || []).length ? (
                  <div className="space-y-2 border border-zinc-300 bg-zinc-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">30-day action plan</p>
                    <ol className="list-decimal space-y-1 pl-5 text-sm leading-6 text-zinc-700 marker:text-zinc-500">
                      {(compareResult.actionPlan || []).map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  </div>
                ) : null}
              </div>
            ) : compareAnswer ? (
              <p className="text-sm whitespace-pre-wrap text-zinc-700">{compareAnswer}</p>
            ) : null}
          </article>
        </div>

        <aside className="space-y-5 lg:col-span-4">
          <article className="space-y-4 border border-zinc-300 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Recommendation</p>
            <h2 className="text-3xl font-semibold">Best long-term alignment</h2>
            {highestAlignment ? (
              <>
                <p className="text-sm text-zinc-700">
                  Based on your profile, <span className="font-semibold">{highestAlignment.title}</span> currently has the strongest long-term fit.
                </p>
                <p className="text-sm text-zinc-700">Reason: high skill overlap and strong growth trajectory.</p>
              </>
            ) : (
              <p className="text-sm text-zinc-700">No saved careers available yet to rank for long-term alignment.</p>
            )}
          </article>

          <AIChatCard
            title="Career Guidance Assistant"
            description="Ask the chatbot to compare your saved careers and recommend a practical next move."
            suggestions={[
              "Which saved career gives me faster growth?",
              "What skill should I prioritize first?",
            ]}
            feature="saved_chat"
            context={{
              savedCareers,
            }}
              buttonLabel="Send"
            placeholder="Ask about your saved careers..."
          />
        </aside>
      </section>
    </div>
  );
}
