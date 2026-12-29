import {
  ApplicationCommandOptionType,
  type RESTPostAPIInteractionChoicesJSONBody,
  Routes,
} from "@mutualzz/api-types";
import { request } from "../api.ts";
import type { Command } from "../command.ts";
import { readOptions, reply } from "../interactions.ts";

const songs = ["Moonlight", "Blue Moon", "Sunrise", "Night Drive"];

const findSongs = (text: string) =>
  songs
    .filter((song) => song.toLowerCase().includes(text.toLowerCase()))
    .slice(0, 25);

export const play: Command = {
  data: {
    name: "play",
    description: "Play a song",
    options: [
      {
        type: ApplicationCommandOptionType.String,
        name: "song",
        description: "Which song",
        required: true,
        autocomplete: true,
      },
    ],
  },
  autocomplete: async ({ token, command }) => {
    const [song] = command.options;
    const text = song && "value" in song ? String(song.value) : "";
    const body: RESTPostAPIInteractionChoicesJSONBody = {
      choices: findSongs(text).map((name) => ({ name, value: name })),
    };
    await request("POST", Routes.interactionChoices(token), body);
  },
  run: async (interaction) => {
    const song = String(readOptions(interaction).song);
    await reply(interaction, {
      content: songs.includes(song)
        ? `Now playing ${song}`
        : "I don't know that song",
    });
  },
};
