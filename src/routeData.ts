import {
  defineRouteMiddleware,
  type StarlightRouteData,
} from "@astrojs/starlight/route-data";
import { isReference } from "./reference/pages";

type SidebarEntry = StarlightRouteData["sidebar"][number];

const [GUIDE, REFERENCE] = ["Guide", "Reference"];

const readSection = (sidebar: SidebarEntry[], label: string) => {
  const section = sidebar.find((entry) => entry.label === label);
  if (section?.type !== "group")
    throw new Error(`The sidebar has no ${label} group`);
  return section.entries;
};

export const onRequest = defineRouteMiddleware(({ locals, url }) => {
  const route = locals.starlightRoute;
  const inReference = isReference(url.pathname);
  const { prev, next } = route.pagination;
  const staysInSection = (link?: { href: string }) =>
    link !== undefined && isReference(link.href) === inReference;

  route.sidebar = readSection(route.sidebar, inReference ? REFERENCE : GUIDE);
  route.pagination = {
    prev: staysInSection(prev) ? prev : undefined,
    next: staysInSection(next) ? next : undefined,
  };
});
