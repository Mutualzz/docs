import {
  InteractionType,
  type RESTPostAPIInteractionRepliesJSONBody,
  type RESTPutAPIApplicationCommandsJSONBody,
  Routes,
} from "@mutualzz/api-types";
import { request } from "./api.ts";
import { connect } from "./gateway.ts";

const commands: RESTPutAPIApplicationCommandsJSONBody = [
  { name: "ping", description: "Check that the bot works" },
];

connect({
  READY: async ({ applicationId, user }) => {
    await request("PUT", Routes.applicationCommands(applicationId), commands);
    console.log(`${user.globalName} is online`);
  },
  INTERACTION_CREATE: async (interaction) => {
    if (interaction.type !== InteractionType.Command) return;
    if (interaction.command.name !== "ping") return;

    const reply: RESTPostAPIInteractionRepliesJSONBody = { content: "Pong!" };
    await request("POST", Routes.interactionReplies(interaction.token), reply);
  },
});
