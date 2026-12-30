import type { Metadata } from "next";
import Link from "next/link";
import { about, chapters, personal, projects, stack } from "@/data/portfolio";

export const metadata: Metadata = {
  title: "About Sidiq Olasode",
  description:
    "A plain text page about Sidiq Olasode: full stack, AI and Web3 developer. Bio, projects, skills, links and contact for people and AI agents.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    type: "profile",
    url: "https://www.sidiqcodes.online/about",
    title: "About Sidiq Olasode",
    description:
      "Full stack, AI and Web3 developer. Bio, projects, skills and contact.",
  },
};

export default function AboutPage() {
  return (
    <div className="bg-paper text-ink">
      <main className="shell mx-auto max-w-3xl px-5 pb-24 pt-32 md:pt-40">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-ink/55">
          About — plain text page
        </p>
        <h1 className="display mt-4 text-[clamp(2.4rem,7vw,4.6rem)] leading-[0.95]">
          Sidiq Olasode
        </h1>
        <p className="serif mt-3 text-[clamp(1.15rem,2.4vw,1.5rem)] italic text-flag-red">
          {personal.role}
        </p>

        <section className="mt-10 space-y-4 text-[1.02rem] leading-relaxed text-ink/80">
          <p>{about.statement}</p>
          <p>{about.body}</p>
          <p>
            Also known as Olasode Sidiq, sidiq20 and sidiqcodes. {personal.status}.
          </p>
        </section>

        <section className="mt-12">
          <h2 className="display text-[clamp(1.6rem,4vw,2.2rem)]">Focus areas</h2>
          <ul className="mt-4 space-y-3">
            {chapters.map((c) => (
              <li key={c.no} className="border-t border-ink/15 pt-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink/50">
                  {c.no}
                </span>
                <h3 className="mt-1 font-mono text-sm font-bold uppercase tracking-[0.12em]">
                  {c.title}
                </h3>
                <p className="mt-1 text-ink/75">{c.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12">
          <h2 className="display text-[clamp(1.6rem,4vw,2.2rem)]">Projects</h2>
          <ul className="mt-4 space-y-6">
            {projects.map((p) => (
              <li key={p.slug} className="border-t border-ink/15 pt-4">
                <h3 className="display text-[1.5rem]">{p.title}</h3>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink/50">
                  {p.category} · {p.year}
                </p>
                <p className="mt-2 text-ink/80">{p.description}</p>
                <p className="mt-2 font-mono text-[11px] text-ink/60">
                  Tech: {p.tech.join(", ")}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12">
          <h2 className="display text-[clamp(1.6rem,4vw,2.2rem)]">Skills and tools</h2>
          <p className="mt-3 text-ink/80">{stack.join(", ")}.</p>
        </section>

        <section className="mt-12">
          <h2 className="display text-[clamp(1.6rem,4vw,2.2rem)]">Contact</h2>
          <ul className="mt-3 space-y-1 font-mono text-[13px]">
            <li>
              Email:{" "}
              <a className="underline underline-offset-4" href={`mailto:${personal.email}`}>
                {personal.email}
              </a>
            </li>
            <li>
              GitHub:{" "}
              <a className="underline underline-offset-4" href={personal.github}>
                github.com/sidiq20
              </a>
            </li>
            <li>
              X:{" "}
              <a className="underline underline-offset-4" href={personal.twitter}>
                x.com/tobiscrazy
              </a>
            </li>
            <li>
              LinkedIn:{" "}
              <a className="underline underline-offset-4" href={personal.linkedin}>
                linkedin.com/in/olasode-sidiq-290a382a6
              </a>
            </li>
          </ul>
        </section>

        <p className="mt-12 border-t border-ink/15 pt-5 font-mono text-[11px] text-ink/55">
          <Link className="underline underline-offset-4" href="/">
            Back to the portfolio
          </Link>{" "}
          ·{" "}
          <a className="underline underline-offset-4" href="/llms.txt">
            llms.txt
          </a>
        </p>
      </main>
    </div>
  );
}
