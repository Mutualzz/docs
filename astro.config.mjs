import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import { referenceSidebar } from "./src/reference/pages.ts";

export default defineConfig({
  site: "https://docs.mutualzz.com",
  vite: {
    environments: { prerender: { resolve: { noExternal: ["cookie"] } } },
  },
  integrations: [
    starlight({
      title: "Mutualzz Docs",
      description:
        "Build bots for Mutualzz and show activities from your game or app.",
      logo: { src: "./src/assets/logo.png", alt: "" },
      favicon: "/favicon.png",
      customCss: ["./src/styles/theme.css"],
      components: { Sidebar: "./src/components/Sidebar.astro" },
      routeMiddleware: "./src/routeData.ts",
      sidebar: [
        {
          label: "Guide",
          items: [
            {
              label: "Make a bot",
              items: [
                "index",
                "getting-started",
                "first-command",
                "handling-commands",
                "buttons-and-modals",
                "bot-permissions",
                "hosting",
              ],
            },
            {
              label: "Basics",
              items: [
                "gateway",
                "permissions",
                "errors",
                "invite-links",
                "user-installs",
                "profile",
              ],
            },
            {
              label: "Messages and threads",
              items: ["messages", "threads"],
            },
            {
              label: "Spaces",
              items: ["spaces", "moderation"],
            },
            {
              label: "Commands",
              items: ["commands/slash-commands", "commands/menu-commands"],
            },
            {
              label: "Components",
              items: [
                "components/overview",
                "components/buttons",
                "components/menus",
                "components/modals",
              ],
            },
            {
              label: "Rich Presence",
              items: ["rich-presence", "rich-presence-protocol"],
            },
          ],
        },
        { label: "Reference", items: referenceSidebar },
      ],
    }),
  ],
});
