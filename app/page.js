import Link from "next/link";

const featureCards = [
  {
    label: "Smart",
    title: "Career-fit matching",
    description: "Get matched with career paths based on your unique profile in real time.",
    cta: "Discover",
    href: "/results",
  },
  {
    label: "Personal",
    title: "Personalized assessments",
    description: "Answer guided questions designed to reveal your true strengths.",
    cta: "Assess",
    href: "/assessment",
  },
];

const processCards = [
  {
    title: "Tell us about your skills and interests",
    body: "Start the career assessment and share what matters most to you.",
    cta: "Begin",
    href: "/assessment",
  },
  {
    title: "Get personalized career suggestions",
    body: "Receive personalized recommendations matched to your profile.",
    cta: "View",
    href: "/results",
  },
  {
    title: "Explore detailed career information",
    body: "Learn skills, industries, and resources for each path.",
    cta: "Read",
    href: "/results",
  },
];

export default function Home() {
  return (
    <div className="space-y-16">
      <section className="grid gap-6 border border-zinc-300 bg-white p-8 md:grid-cols-2 md:p-10">
        <div className="space-y-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Meet Your Career Advisor</p>
          <h1 className="max-w-md text-5xl font-semibold leading-tight">Find your ideal career path</h1>
          <p className="max-w-md text-sm leading-7 text-zinc-700">
            MyCareer matches your skills, interests, and career goals in real time. Discover transparent
            recommendations and practical next steps.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/assessment"
              className="border border-black bg-black px-5 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98]"
            >
              Start Career Analysis
            </Link>
            <Link
              href="/results"
              className="border border-zinc-700 bg-white px-5 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100 active:scale-[0.98]"
            >
              Learn
            </Link>
          </div>
        </div>
        <div className="grid gap-3 self-stretch sm:grid-cols-2">
          <article className="space-y-2 border border-zinc-300 bg-zinc-50 p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Assessment</p>
            <p className="text-3xl font-semibold">5 steps</p>
            <p className="text-sm text-zinc-700">Build your profile using skills, interests, and work preferences.</p>
          </article>
          <article className="space-y-2 border border-zinc-300 bg-zinc-50 p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Results</p>
            <p className="text-3xl font-semibold">Top matches</p>
            <p className="text-sm text-zinc-700">Review ranked career matches and open full role details instantly.</p>
          </article>
          <article className="space-y-2 border border-zinc-300 bg-zinc-50 p-5 sm:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Guidance</p>
            <p className="text-2xl font-semibold">Clear next steps</p>
            <p className="text-sm text-zinc-700">
              Get practical recommendations for skills, learning path, and role preparation.
            </p>
          </article>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-5xl flex-col items-center space-y-8">
        <div className="flex w-full max-w-3xl flex-col items-center space-y-3 text-center">
          <p className="mx-auto text-center text-xs font-semibold uppercase tracking-widest text-zinc-600">Features</p>
          <h2 className="mx-auto text-center text-5xl font-semibold">What makes us different</h2>
          <p className="mx-auto max-w-2xl text-center text-sm text-zinc-700">Intelligent Matching Design for Multiple Industries</p>
        </div>

        <div className="grid w-full gap-4 lg:grid-cols-12">
          {featureCards.map((card) => (
            <article key={card.title} className="space-y-3 border border-zinc-300 bg-white p-6 lg:col-span-4">
              <p className="text-xs font-semibold text-zinc-600">{card.label}</p>
              <h3 className="text-3xl font-semibold leading-tight">{card.title}</h3>
              <p className="text-sm leading-6 text-zinc-700">{card.description}</p>
              <Link
                href={card.href}
                className="inline-flex w-fit items-center border border-black bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98]"
              >
                {card.cta}
              </Link>
            </article>
          ))}

          <article className="space-y-4 border border-zinc-300 bg-zinc-50 p-6 lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Interactive</p>
            <h3 className="text-3xl font-semibold leading-tight">Dive into career details and save your favorites</h3>
            <p className="text-sm leading-6 text-zinc-700">
              Explore each role with transparent reasoning, skill-gap insights, and tailored growth plans.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/results"
                className="inline-flex items-center border border-black bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98]"
              >
                Explore
              </Link>
              <Link
                href="/saved"
                className="inline-flex items-center border border-zinc-700 bg-white px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100 active:scale-[0.98]"
              >
                Save
              </Link>
            </div>
          </article>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-5xl flex-col items-center space-y-8 border border-zinc-300 bg-zinc-50 p-8">
        <div className="flex w-full max-w-3xl flex-col items-center space-y-3 text-center">
          <p className="mx-auto text-center text-xs font-semibold uppercase tracking-widest text-zinc-600">Process</p>
          <h2 className="mx-auto text-center text-5xl font-semibold">How it works</h2>
          <p className="mx-auto max-w-2xl text-center text-sm text-zinc-700">Three Simple Steps to Discover Your Next Career Move</p>
        </div>

        <div className="grid w-full gap-4 lg:grid-cols-3">
          {processCards.map((card, index) => (
            <article
              key={card.title}
              className="flex h-full flex-col gap-4 border border-zinc-300 bg-white p-6 text-zinc-900"
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Step {index + 1}</p>
              <h3 className="text-3xl font-semibold leading-tight">{card.title}</h3>
              <p className="text-sm leading-6 text-zinc-700">{card.body}</p>
              <div className="mt-auto pt-3">
                <Link
                  href={card.href}
                  className="inline-flex min-w-24 items-center justify-center border border-black bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98]"
                >
                  {card.cta}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border border-zinc-300 bg-zinc-50 px-6 py-12 text-zinc-900 md:px-10 md:py-14">
        <div className="mx-auto grid w-full max-w-5xl gap-8 md:grid-cols-12 md:items-end">
          <div className="space-y-4 md:col-span-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Next Step</p>
            <h2 className="max-w-2xl text-4xl font-semibold leading-tight md:text-5xl">Ready to explore your future?</h2>
            <p className="max-w-2xl text-sm leading-7 text-zinc-700">
              Complete your assessment to get focused career matches, then review detailed role insights and practical growth steps.
            </p>
          </div>

          <div className="space-y-3 border border-zinc-300 bg-white p-5 md:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Get Started</p>
            <div className="grid gap-3">
              <Link
                href="/assessment"
                className="w-full border border-black bg-black px-5 py-2 text-center text-sm font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98]"
              >
                Start Assessment
              </Link>
              <Link
                href="/results"
                className="w-full border border-zinc-700 bg-white px-5 py-2 text-center text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100 active:scale-[0.98]"
              >
                Browse Results
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-4xl flex-col items-center space-y-6 py-12 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Mission</p>
        <h2 className="mx-auto max-w-3xl text-5xl font-semibold leading-tight">We built MyCareer to change how people find work</h2>
        <p className="mx-auto max-w-3xl text-sm leading-7 text-zinc-700">
          Career decisions should not be made in the dark. We use data-driven guidance to cut through noise and match you with
          paths that actually fit. MyCareer is designed to support users across different interests and professions.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            href="/about"
            className="border border-zinc-700 bg-white px-5 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100 active:scale-[0.98]"
          >
            Learn
          </Link>
          <Link
            href="/saved"
            className="border border-zinc-700 bg-white px-5 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100 active:scale-[0.98]"
          >
            More →
          </Link>
        </div>
      </section>
    </div>
  );
}
