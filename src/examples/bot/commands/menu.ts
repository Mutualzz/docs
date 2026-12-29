import { ApplicationCommandType } from "@mutualzz/api-types";
import type { Command } from "../command.ts";
import { reply } from "../interactions.ts";

export const userInfo: Command = {
  data: { type: ApplicationCommandType.User, name: "User Info" },
  run: async (interaction) => {
    if (interaction.command.type !== ApplicationCommandType.User) return;

    const { targetUser } = interaction.command;
    await reply(interaction, {
      content: `${targetUser.username} has the ID ${targetUser.id}`,
    });
  },
};

export const quoteMessage: Command = {
  data: { type: ApplicationCommandType.Message, name: "Quote Message" },
  run: async (interaction) => {
    if (interaction.command.type !== ApplicationCommandType.Message) return;

    const { content } = interaction.command.targetMessage;
    const quote = content
      ? `> ${content.replaceAll("\n", "\n> ")}`
      : "That message has no text";
    await reply(interaction, { content: quote.slice(0, 2000) });
  },
};
