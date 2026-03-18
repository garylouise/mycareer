"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import AIChatCard from "../../components/AIChatCard";
import { careerRecommendations } from "../../lib/careers";
import { loadGeneratedResults } from "../../lib/resultsStorage";
import { getSavedCareersForCurrentUser, saveCareerForCurrentUser } from "../../lib/savedCareersClient";

function SkillLine({ label, value }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs font-semibold text-zinc-600">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="h-2 bg-zinc-300">
        <div className="h-2 bg-zinc-700" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export default function CareerDetailPage() {
  const params = useParams();
  const slug = String(params?.slug || "");
  const [isHydrated, setIsHydrated] = useState(false);
  const [generatedResults, setGeneratedResults] = useState([]);
  const [savedCareers, setSavedCareers] = useState([]);
  const [savedSlugs, setSavedSlugs] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadResults = async () => {
      const results = await loadGeneratedResults();

      if (!isMounted) {
        return;
      }

      setGeneratedResults(results);
      setIsHydrated(true);
    };

    loadResults();

    return () => {
      isMounted = false;
    };
  }, []);

  const allCareers = useMemo(() => {
    const merged = [...generatedResults, ...savedCareers, ...careerRecommendations];
    const seen = new Set();

    return merged.filter((item) => {
      const itemSlug = String(item?.slug || "");
      if (!itemSlug || seen.has(itemSlug)) {
        return false;
      }

      seen.add(itemSlug);
      return true;
    });
  }, [generatedResults, savedCareers]);

  const career = useMemo(
    () => allCareers.find((item) => item.slug === slug),
    [allCareers, slug]
  );

  const relatedCareers = useMemo(
    () => allCareers.filter((item) => item.slug !== slug).slice(0, 4),
    [allCareers, slug]
  );

  useEffect(() => {
    const loadSaved = async () => {
      try {
        const saved = await getSavedCareersForCurrentUser();
        setSavedCareers(saved);
        setSavedSlugs(saved.map((item) => item.slug));
      } catch {
        setSavedCareers([]);
        setSavedSlugs([]);
      }
    };

    loadSaved();
  }, []);

  const handleSaveCareer = async () => {
    if (!career) {
      return;
    }

    setIsSaving(true);
    setSaveError("");

    try {
      const updated = await saveCareerForCurrentUser(career);
      setSavedSlugs(updated.map((item) => item.slug));
    } catch (error) {
      setSaveError(error.message || "Unable to save this career.");
    } finally {
      setIsSaving(false);
    }
  };

  if (!isHydrated) {
    return (
      <div className="space-y-4 border border-zinc-300 bg-white p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Career Details</p>
        <p className="text-sm text-zinc-700">Loading career details...</p>
      </div>
    );
  }

  if (!career) {
    return (
      <div className="space-y-4 border border-zinc-400 bg-zinc-100 p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Career Details</p>
        <h1 className="text-4xl font-semibold">Career not found</h1>
        <p className="text-sm text-zinc-700">
          This career is unavailable right now. Generate new recommendations, then open details again.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/assessment"
            className="border border-black bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98]"
          >
            Generate Recommendations
          </Link>
          <Link
            href="/results"
            className="border border-zinc-700 bg-white px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100 active:scale-[0.98]"
          >
            Back to Results
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-14">
      <section className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Career Details</p>
        <h1 className="text-5xl font-semibold">{career.title}</h1>
        <p className="max-w-3xl text-sm leading-7 text-zinc-700">{career.summary}</p>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="border border-zinc-300 bg-zinc-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Match Score</p>
            <p className="text-2xl font-semibold">{career.match}%</p>
          </div>
          <div className="border border-zinc-300 bg-zinc-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Estimated Salary Range</p>
            <p className="text-sm font-medium text-zinc-900">{career.salaryRange}</p>
          </div>
          <div className="border border-zinc-300 bg-zinc-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Hiring Outlook</p>
            <p className="text-sm font-medium text-zinc-900">{career.outlook}</p>
          </div>
          <div className="border border-zinc-300 bg-zinc-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Priority Focus Skill</p>
            <p className="text-sm font-medium text-zinc-900">{(career.requiredSkills || [])[0] || "Core role skills"}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-7 lg:grid-cols-12">
        <div className="space-y-7 lg:col-span-8">
          <article className="space-y-6 border border-zinc-300 bg-white p-6">
            <h2 className="text-2xl font-semibold">Quick fit overview</h2>
            <div className="space-y-4 border border-zinc-200 bg-zinc-50 p-4">
              <p className="text-sm leading-7 text-zinc-700">
                {career.matchExplanation || "Based on your profile, this role offers strong long-term alignment with your strengths and growth preferences."}
              </p>
              {(career.fitConnections || []).length ? (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Why this role fits your profile</p>
                  <ul className="list-disc space-y-2 pl-5 text-sm leading-7 text-zinc-700 marker:text-zinc-500">
                    {(career.fitConnections || []).slice(0, 4).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <SkillLine label="Skills Alignment" value={career.breakdown.skills} />
              <SkillLine label="Interests Alignment" value={career.breakdown.interests} />
              <SkillLine label="Education Alignment" value={career.breakdown.education} />
            </div>
          </article>

          <article className="space-y-5 border border-zinc-300 bg-white p-6">
            <h2 className="text-2xl font-semibold">Skills strategy</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-3 border border-zinc-200 bg-zinc-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Top strengths and role impact</p>
                <ul className="list-disc space-y-2 pl-5 text-sm leading-7 text-zinc-700">
                  {(career.strengths || []).slice(0, 3).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-3 border border-zinc-200 bg-zinc-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Top skill gaps to close</p>
                <ul className="list-disc space-y-2 pl-5 text-sm leading-7 text-zinc-700">
                  {(career.gaps || []).slice(0, 3).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="space-y-3 border border-zinc-200 bg-zinc-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Priority skills to focus on next</p>
              <div className="flex flex-wrap gap-2">
                {(career.requiredSkills || []).slice(0, 6).map((skill) => (
                  <span key={skill} className="border border-zinc-300 bg-white px-2 py-1 text-xs font-medium text-zinc-800">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </article>

          <article className="space-y-5 border border-zinc-300 bg-white p-6">
            <h2 className="text-2xl font-semibold">Learning and action plan</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-3 border border-zinc-200 bg-zinc-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Learning roadmap</p>
                <ol className="list-decimal space-y-2 pl-5 text-sm leading-7 text-zinc-700">
                  {(career.learningPath || []).slice(0, 3).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
              </div>
              <div className="space-y-3 border border-zinc-200 bg-zinc-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Career preparation steps</p>
                <ol className="list-decimal space-y-2 pl-5 text-sm leading-7 text-zinc-700">
                  {(career.preparationSteps || []).slice(0, 3).map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <div className="space-y-2 border border-zinc-200 bg-zinc-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Days 1-30</p>
                <p className="text-sm text-zinc-700">Build fundamentals and set a weekly study rhythm.</p>
                <p className="text-sm text-zinc-900">Focus: {(career.learningPath || [])[0] || "core foundations"}</p>
              </div>
              <div className="space-y-2 border border-zinc-200 bg-zinc-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Days 31-60</p>
                <p className="text-sm text-zinc-700">Complete one practical project to demonstrate capability.</p>
                <p className="text-sm text-zinc-900">Focus: {(career.preparationSteps || [])[0] || "hands-on implementation"}</p>
              </div>
              <div className="space-y-2 border border-zinc-200 bg-zinc-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Days 61-90</p>
                <p className="text-sm text-zinc-700">Refine interview readiness and role transition plan.</p>
                <p className="text-sm text-zinc-900">Focus: {(career.preparationSteps || [])[1] || "job-readiness and interview practice"}</p>
              </div>
            </div>
          </article>

          <article className="space-y-4 border border-zinc-300 bg-white p-6">
            <h2 className="text-2xl font-semibold">Role details</h2>
            <p className="text-sm leading-7 text-zinc-700">{career.workEnvironment || "Work setup depends on employer and role setup."}</p>

            <details className="border border-zinc-200 bg-zinc-50 p-4" open>
              <summary className="cursor-pointer text-sm font-semibold text-zinc-900">Core responsibilities</summary>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-zinc-700">
                {(career.responsibilities || []).slice(0, 5).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </details>

            <details className="border border-zinc-200 bg-zinc-50 p-4">
              <summary className="cursor-pointer text-sm font-semibold text-zinc-900">Typical daily tasks</summary>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-zinc-700">
                {(career.dailyTasks || []).slice(0, 5).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </details>

            <details className="border border-zinc-200 bg-zinc-50 p-4">
              <summary className="cursor-pointer text-sm font-semibold text-zinc-900">Realistic expectations</summary>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-zinc-700">
                {(career.realisticExpectations || []).slice(0, 5).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </details>

            <details className="border border-zinc-200 bg-zinc-50 p-4">
              <summary className="cursor-pointer text-sm font-semibold text-zinc-900">Recommended certifications</summary>
              {(career.certifications || []).length ? (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-zinc-700">
                  {(career.certifications || []).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-zinc-700">No specific certification is required for this path, but practical training is recommended.</p>
              )}
            </details>
          </article>

          <article className="space-y-4 border border-zinc-300 bg-white p-6">
            <h2 className="text-3xl font-semibold">Compare related career paths</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {relatedCareers.map((item) => (
                <div key={item.slug} className="space-y-1 border border-zinc-200 bg-zinc-50 p-4">
                  <p className="text-xl font-semibold">{item.title}</p>
                  <p className="text-sm text-zinc-700">Match: {item.match}%</p>
                  <Link href={`/careers/${item.slug}`} className="text-sm font-semibold">
                    Compare paths →
                  </Link>
                </div>
              ))}
            </div>
          </article>
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <article className="space-y-4 border border-zinc-300 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Role snapshot</p>
            <p className="text-sm">Match Score: {career.match}%</p>
            <p className="text-sm">Estimated Salary Range: {career.salaryRange}</p>
            <p className="text-sm">Hiring Outlook and Demand Trend: {career.outlook}</p>

            <button
              type="button"
              onClick={handleSaveCareer}
              disabled={isSaving || savedSlugs.includes(career.slug)}
              className="mt-2 w-full border border-black bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {savedSlugs.includes(career.slug) ? "Saved" : isSaving ? "Saving..." : "Save Career"}
            </button>

            {saveError ? <p className="text-sm text-red-700">{saveError}</p> : null}
          </article>

          <AIChatCard
            title="Ask about this career"
            description="Chat with your career advisor for deeper insight, scenario testing, and practical planning."
            suggestions={[
              "How long does it take to be job-ready?",
              "Which certification improves my match fastest?",
              "Is this path suitable for remote work?",
            ]}
            feature="career_detail_chat"
            context={{
              career: {
                title: career.title,
                summary: career.summary,
                match: career.match,
                strengths: career.strengths,
                gaps: career.gaps,
                requiredSkills: career.requiredSkills,
                learningPath: career.learningPath,
                certifications: career.certifications,
                preparationSteps: career.preparationSteps,
                responsibilities: career.responsibilities,
                dailyTasks: career.dailyTasks,
                realisticExpectations: career.realisticExpectations,
                salaryRange: career.salaryRange,
                outlook: career.outlook,
              },
            }}
            buttonLabel="Send"
            placeholder="Ask about this career path..."
          />
        </aside>
      </section>

      <section className="pt-2">
        <Link
          href="/results"
          className="inline-flex border border-zinc-700 bg-white px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100 active:scale-[0.98]"
        >
          Back to Results
        </Link>
      </section>
    </div>
  );
}
