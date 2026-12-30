import {
  ApplicationCommandOptionType,
  ApplicationIntegrationType,
  MessageFlags,
  PermissionFlags,
  type RESTPatchAPISpaceMemberTimeoutJSONBody,
  Routes,
} from "@mutualzz/api-types";
import { request, RequestError } from "../api.ts";
import type { Command } from "../command.ts";
import { readOptions, reply } from "../interactions.ts";

const timeOut = async (spaceId: string, userId: string, minutes: number) => {
  const body: RESTPatchAPISpaceMemberTimeoutJSONBody = {
    timeoutUntil: new Date(Date.now() + minutes * 60_000).toISOString(),
  };

  try {
    await request("PATCH", Routes.spaceMemberTimeout(spaceId, userId), body);
    return `<@${userId}> can talk again in ${minutes} minutes.`;
  } catch (error) {
    if (error instanceof RequestError && error.status === 403)
      return "I can't time out that person. Check that I have the Moderate Members permission and that my role is above theirs.";
    throw error;
  }
};

export const timeout: Command = {
  data: {
    name: "timeout",
    description: "Time someone out",
    defaultPermissions: PermissionFlags.ModerateMembers.toString(),
    integrationTypes: [ApplicationIntegrationType.SpaceInstall],
    options: [
      {
        type: ApplicationCommandOptionType.User,
        name: "who",
        description: "Who",
        required: true,
      },
      {
        type: ApplicationCommandOptionType.Integer,
        name: "minutes",
        description: "For how long, 10 minutes by default",
        minValue: 1,
        maxValue: 1440,
      },
    ],
  },
  run: async (interaction) => {
    const { spaceId } = interaction;
    if (!spaceId) return;

    const { who, minutes = 10 } = readOptions(interaction);
    await reply(interaction, {
      content: await timeOut(spaceId, String(who), Number(minutes)),
      flags: MessageFlags.Ephemeral.toString(),
    });
  },
};
