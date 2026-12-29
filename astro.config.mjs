import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://docs.mutualzz.com",
  vite: {
    environments: { prerender: { resolve: { noExternal: ["cookie"] } } },
  },
  integrations: [
    starlight({
      title: "Mutualzz Docs",
      description: "Build bots for Mutualzz.",
      logo: { src: "./src/assets/logo.png", alt: "" },
      favicon: "/favicon.png",
      customCss: ["./src/styles/theme.css"],
      sidebar: [
        {
          label: "Start here",
          items: [
            "index",
            "getting-started",
            "invite-links",
            "profile",
            "gateway",
            "permissions",
            "errors",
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
      ],
    }),
  ],
});
