import { ApplicationCommandOptionType } from "@mutualzz/api-types";
import type { Command } from "../command.ts";
import { readOptions, reply } from "../interactions.ts";

export const roll: Command = {
  data: {
    name: "roll",
    description: "Roll a die",
    options: [
      {
        type: ApplicationCommandOptionType.Integer,
        name: "sides",
        description: "How many sides, 6 by default",
        minValue: 2,
        maxValue: 100,
      },
    ],
  },
  run: async (interaction) => {
    const sides = Number(readOptions(interaction).sides ?? 6);
    const result = Math.floor(Math.random() * sides) + 1;
    await reply(interaction, {
      content: `You rolled ${result} out of ${sides}`,
    });
  },
};
