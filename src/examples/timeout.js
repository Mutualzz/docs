const commands = [
  { name: "ping", description: "Check that the bot works" },
  {
    name: "timeout",
    description: "Time someone out",
    defaultPermissions: "2048",
    options: [
      { type: 4, name: "who", description: "Who", required: true },
      {
        type: 1,
        name: "minutes",
        description: "For how long, 10 minutes by default",
        minValue: 1,
        maxValue: 1440,
      },
    ],
  },
];

const timeOut = async (spaceId, { who, minutes = 10 }) => {
  const end = new Date(Date.now() + minutes * 60_000);
  try {
    await request("PATCH", `/spaces/${spaceId}/members/${who}/timeout`, {
      timeoutUntil: end.toISOString(),
    });
    return `<@${who}> can talk again in ${minutes} minutes.`;
  } catch (error) {
    console.error(error);
    return "I can't time out that person.";
  }
};

const handlers = {
  READY: async ({ applicationId, user }) => {
    await request("PUT", `/applications/${applicationId}/commands`, commands);
    console.log(`${user.globalName} is online`);
  },
  INTERACTION_CREATE: async ({ token: interactionToken, spaceId, command }) => {
    if (!command) return;

    const options = Object.fromEntries(
      command.options.map(({ name, value }) => [name, value]),
    );
    const content =
      command.name === "timeout" ? await timeOut(spaceId, options) : "Pong!";

    await request("POST", `/interactions/${interactionToken}/replies`, {
      content,
      ephemeral: true,
    });
  },
};
