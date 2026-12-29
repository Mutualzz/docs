import type { Command } from "../command.ts";
import { reply } from "../interactions.ts";

export const ping: Command = {
  data: { name: "ping", description: "Check that the bot works" },
  run: (interaction) => reply(interaction, { content: "Pong!" }),
};
