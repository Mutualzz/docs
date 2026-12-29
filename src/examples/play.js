const commands = [
  {
    name: "play",
    description: "Play a song",
    options: [
      {
        type: 0,
        name: "song",
        description: "Which song",
        required: true,
        autocomplete: true,
      },
    ],
  },
];

const songs = ["Moonlight", "Blue Moon", "Sunrise", "Night Drive"];

const findSongs = (text) =>
  songs
    .filter((song) => song.toLowerCase().includes(text.toLowerCase()))
    .slice(0, 25);

const handlers = {
  READY: async ({ applicationId, user }) => {
    await request("PUT", `/applications/${applicationId}/commands`, commands);
    console.log(`${user.globalName} is online`);
  },
  INTERACTION_CREATE: async ({ type, token: interactionToken, command }) => {
    if (type === 3) {
      const focused = command.options.find((option) => option.focused);
      await request("POST", `/interactions/${interactionToken}/choices`, {
        choices: findSongs(focused.value).map((song) => ({
          name: song,
          value: song,
        })),
      });
    }

    if (type === 0) {
      const song = command.options[0].value;
      await request("POST", `/interactions/${interactionToken}/replies`, {
        content: songs.includes(song)
          ? `Now playing ${song}`
          : "I don't know that song",
      });
    }
  },
};
