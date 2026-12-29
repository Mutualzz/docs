import {
  ApplicationCommandOptionType,
  type RESTPostAPIInteractionChoicesJSONBody,
  Routes,
} from "@mutualzz/api-types";
import { request } from "../api.ts";
import type { Command } from "../command.ts";
import { readOptions, reply } from "../interactions.ts";

const cookingMinutes = new Map([
  ["Pancakes", 20],
  ["Pan Pizza", 45],
  ["Lasagna", 90],
  ["Tomato Soup", 30],
]);

const findDishes = (text: string) =>
  [...cookingMinutes.keys()]
    .filter((dish) => dish.toLowerCase().includes(text.toLowerCase()))
    .slice(0, 25);

export const recipe: Command = {
  data: {
    name: "recipe",
    description: "Look up a recipe",
    options: [
      {
        type: ApplicationCommandOptionType.String,
        name: "dish",
        description: "Which dish",
        required: true,
        autocomplete: true,
      },
    ],
  },
  autocomplete: async ({ token, command }) => {
    const [dish] = command.options;
    const text = dish && "value" in dish ? String(dish.value) : "";
    const body: RESTPostAPIInteractionChoicesJSONBody = {
      choices: findDishes(text).map((name) => ({ name, value: name })),
    };
    await request("POST", Routes.interactionChoices(token), body);
  },
  run: async (interaction) => {
    const dish = String(readOptions(interaction).dish);
    const minutes = cookingMinutes.get(dish);
    await reply(interaction, {
      content: minutes
        ? `${dish} takes ${minutes} minutes`
        : "I don't know that dish",
    });
  },
};
