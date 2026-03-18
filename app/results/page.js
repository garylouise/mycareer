"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AIChatCard from "../components/AIChatCard";
import { careerRecommendations } from "../lib/careers";
import { loadGeneratedResults } from "../lib/resultsStorage";
import { getSavedCareersForCurrentUser, saveCareerForCurrentUser } from "../lib/savedCareersClient";

export default function ResultsPage() {
  const [generatedResults, setGeneratedResults] = useState([]);
  const [savedSlugs, setSavedSlugs] = useState([]);
  const [savingSlug, setSavingSlug] = useState("");
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadResults = async () => {
      const results = await loadGeneratedResults();
      if (isMounted) {
        setGeneratedResults(results);
      }
    };

    loadResults();

    const loadSaved = async () => {
      try {
        const saved = await getSavedCareersForCurrentUser();
        setSavedSlugs(saved.map((item) => item.slug));
      } catch {
        setSavedSlugs([]);
      }
    };

    loadSaved();

    return () => {
      isMounted = false;
    };
  }, []);

  const displayedCareers = generatedResults.length ? generatedResults : careerRecommendations;
  const hasResults = displayedCareers.length > 0;

  const handleSaveCareer = async (career) => {
    setSavingSlug(career.slug);
    setSaveError("");

    try {
      const updated = await saveCareerForCurrentUser(career);
      setSavedSlugs(updated.map((item) => item.slug));
    } catch (error) {
      setSaveError(error.message || "Unable to save this career.");
    } finally {
      setSavingSlug("");
    }
  };

  return (
    <div className="space-y-12">
      <section className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Career Fit Dashboard</p>
        <h1 className="text-5xl font-semibold">Your role-fit results</h1>
        <p className="max-w-2xl text-sm text-zinc-700">Review your ranked career matches and open each role for full details.</p>
      </section>

      <section className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-12">
          {saveError ? (
            <div className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">{saveError}</div>
          ) : null}

          {hasResults ? displayedCareers.map((career, index) => (
            <article key={career.slug} className="space-y-6 border border-zinc-300 bg-white p-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Rank #{index + 1}</p>
                  <h2 className="text-3xl font-semibold">{career.title}</h2>
                </div>
                <div className="min-w-32 border border-zinc-300 bg-zinc-50 px-5 py-4 text-center">
                  <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Match score</p>
                  <p className="text-4xl font-semibold leading-none">{career.match}%</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href={`/careers/${career.slug}`}
                  className="border border-black bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98]"
                >
                  View Career Details
                </Link>
                <button
                  type="button"
                  onClick={() => handleSaveCareer(career)}
                  disabled={savingSlug === career.slug || savedSlugs.includes(career.slug)}
                  className="border border-zinc-700 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {savedSlugs.includes(career.slug)
                    ? "Saved"
                    : savingSlug === career.slug
                      ? "Saving..."
                      : "Save Career"}
                </button>
              </div>
            </article>
          )) : (
            <article className="space-y-4 border border-zinc-300 bg-white p-7">
              <h2 className="text-3xl font-semibold">No results yet</h2>
              <p className="text-sm text-zinc-700">
                Complete your career assessment to generate your first AI recommendation set.
              </p>
              <Link
                href="/assessment"
                className="inline-flex border border-black bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98]"
              >
                Start Assessment
              </Link>
            </article>
          )}
        </div>

        <AIChatCard
          title="Career Guidance Assistant"
          heading="Discuss your results"
          description="Ask the assistant to compare options and plan next steps after reviewing your career matches."
          suggestions={[
            "Help me interpret my results.",
            "What should I improve first?",
            "How can I increase my match score?",
          ]}
          feature="results_chat"
          context={{
            hasResults,
            careersCount: displayedCareers.length,
            careers: displayedCareers.slice(0, 5).map((career) => ({
              title: career.title,
              match: career.match,
            })),
          }}
          buttonLabel="Send"
          placeholder="Ask about your results..."
        />
      </section>
    </div>
  );
}
