import {
  type APIInteraction,
  InteractionType,
  MessageFlags,
  Routes,
} from "@mutualzz/api-types";
import { request } from "./api.ts";
import { commands } from "./commands/index.ts";
import { connect } from "./gateway.ts";
import { reply } from "./interactions.ts";

const findCommand = (name: string) =>
  commands.find(({ data }) => data.name === name);

const findOwner = (customId: string) => findCommand(customId.split(":")[0]);

const answer = async (interaction: APIInteraction) => {
  switch (interaction.type) {
    case InteractionType.Command:
      return findCommand(interaction.command.name)?.run(interaction);
    case InteractionType.Autocomplete:
      return findCommand(interaction.command.name)?.autocomplete?.(interaction);
    case InteractionType.Component:
      return findOwner(interaction.component.customId)?.component?.(
        interaction,
      );
    case InteractionType.Modal:
      return findOwner(interaction.modal.customId)?.modal?.(interaction);
  }
};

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
    try {
      await answer(interaction);
    } catch (error) {
      console.error(error);
      if (interaction.type === InteractionType.Autocomplete) return;
      await reply(interaction, {
        content: "Something went wrong.",
        flags: MessageFlags.Ephemeral.toString(),
      });
    }
  },
});
