import {
  ButtonStyle,
  ComponentType,
  type RESTPostAPIInteractionRepliesJSONBody,
} from "@mutualzz/api-types";
import type { Command } from "../command.ts";
import { changeMessage, reply } from "../interactions.ts";

const flip = () =>
  ({
    content: Math.random() < 0.5 ? "Heads" : "Tails",
    components: [
      [
        {
          type: ComponentType.Button,
          style: ButtonStyle.Primary,
          label: "Flip again",
          customId: "coin:again",
        },
      ],
    ],
  }) satisfies RESTPostAPIInteractionRepliesJSONBody;

export const coin: Command = {
  data: { name: "coin", description: "Flip a coin" },
  run: (interaction) => reply(interaction, flip()),
  component: (interaction) => changeMessage(interaction, flip()),
};
