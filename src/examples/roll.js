const commands = [
  { name: "ping", description: "Check that the bot works" },
  {
    name: "roll",
    description: "Roll a die",
    options: [
      {
        type: 1,
        name: "sides",
        description: "How many sides, 6 by default",
        minValue: 2,
        maxValue: 100,
      },
    ],
  },
];

const answers = {
  ping: () => "Pong!",
  roll: ({ sides = 6 }) =>
    `You rolled ${Math.floor(Math.random() * sides) + 1} out of ${sides}`,
};

const handlers = {
  READY: async ({ applicationId, user }) => {
    await request("PUT", `/applications/${applicationId}/commands`, commands);
    console.log(`${user.globalName} is online`);
  },
  INTERACTION_CREATE: async ({ token: interactionToken, command }) => {
    if (!command) return;

    const options = Object.fromEntries(
      command.options.map(({ name, value }) => [name, value]),
    );
    await request("POST", `/interactions/${interactionToken}/replies`, {
      content: answers[command.name](options),
    });
  },
};
