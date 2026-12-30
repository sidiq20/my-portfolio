import { about, chapters, personal, projects, stack } from "@/data/portfolio";

export const dynamic = "force-static";

export function GET() {
  const baseUrl = "https://www.sidiqcodes.online";

  const lines = [
    "# Sidiq Olasode",
    "",
    "> Sidiq Olasode (also Olasode Sidiq; usernames sidiq20 and sidiqcodes) is a Full Stack Developer, AI enthusiast and Web3 developer. He builds web apps, AI products and Solana programs.",
    "",
    "## Profile",
    "",
    `- Name: Sidiq Olasode`,
    `- Also known as: Olasode Sidiq, sidiq20, sidiqcodes`,
    `- Role: ${personal.role}`,
    `- Location: Nigeria (remote-friendly)`,
    `- Status: ${personal.status}`,
    `- Email: ${personal.email}`,
    `- Website: ${baseUrl}`,
    `- Simple text bio page: ${baseUrl}/about`,
    "",
    "## About",
    "",
    about.statement,
    "",
    about.body,
    "",
    "## Focus areas",
    "",
    ...chapters.map((c) => `- ${c.title}: ${c.body}`),
    "",
    "## Projects",
    "",
    ...projects.flatMap((p) => [
      `### ${p.title} (${p.category}, ${p.year})`,
      "",
      `${p.description}`,
      "",
      `Tech: ${p.tech.join(", ")}`,
      ...(p.github ? [`GitHub: ${p.github}`] : []),
      "",
    ]),
    "## Skills and tools",
    "",
    stack.join(", "),
    "",
    "## Links",
    "",
    `- GitHub: ${personal.github}`,
    `- X (Twitter): ${personal.twitter}`,
    `- LinkedIn: ${personal.linkedin}`,
    `- WhatsApp: ${personal.whatsapp}`,
    "",
    "## Sitemap",
    "",
    `- ${baseUrl} — interactive portfolio`,
    `- ${baseUrl}/about — plain text bio and project summary`,
    `- ${baseUrl}/sitemap.xml — sitemap`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
