import { InteractionType, MessageFlags, Routes } from "@mutualzz/api-types";
import { request } from "./api.ts";
import { commands } from "./commands/index.ts";
import { connect } from "./gateway.ts";
import { reply } from "./interactions.ts";

connect({
  READY: async ({ applicationId, user }) => {
    await request(
      "PUT",
      Routes.applicationCommands(applicationId),
      commands.map(({ data }) => data),
    );
    console.log(`${user.globalName} is online`);
  },
  INTERACTION_CREATE: async (interaction) => {
    if (interaction.type !== InteractionType.Command) return;

    const { name } = interaction.command;
    const command = commands.find(({ data }) => data.name === name);
    try {
      await command?.run(interaction);
    } catch (error) {
      console.error(error);
      await reply(interaction, {
        content: "Something went wrong.",
        flags: MessageFlags.Ephemeral.toString(),
      });
    }
  },
});
