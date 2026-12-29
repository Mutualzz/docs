const pages = import.meta.glob<string>("../content/docs/**/*.mdx", {
  query: "?raw",
  import: "default",
  eager: true,
});

const ROUTE = /(GET|POST|PUT|PATCH|DELETE) (\/[^\s`?"]*)/g;

export interface GuideLink {
  title: string;
  href: string;
}

const slugOf = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .trim()
    .replace(/\s/g, "-");

export const routeKey = (method: string, route: string) =>
  `${method} ${route.replace(/\{[^}]+\}/g, "{}")}`;

const mentions = new Map<string, GuideLink>();
const asides = new Map<string, GuideLink>();
const examples = new Map<string, GuideLink>();

const linksFor = (line: string) => {
  if (line.includes('title="')) return examples;
  return /^[`|]/.test(line) ? mentions : asides;
};

for (const [file, source] of Object.entries(pages)) {
  const page = file.replace("../content/docs/", "/").replace(/\.mdx$/, "/");
  let title = /^title: (.+)$/m.exec(source)?.[1] ?? page;
  let href = page;

  for (const line of source.split(/\r?\n/)) {
    const heading = /^#{2,4} (.+)$/.exec(line)?.[1];
    if (heading) {
      title = heading;
      href = `${page}#${slugOf(heading)}`;
    }
    const found = linksFor(line);
    for (const [, method, route] of line.matchAll(ROUTE)) {
      const key = routeKey(method, route);
      if (!found.has(key)) found.set(key, { title, href });
    }
  }
}

export const findGuide = (method: string, route: string) => {
  const key = routeKey(method, route);
  return mentions.get(key) ?? asides.get(key) ?? examples.get(key);
};
