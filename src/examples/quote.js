const commands = [
  { name: "ping", description: "Check that the bot works" },
  { type: 1, name: "User Info" },
  { type: 2, name: "Quote Message" },
];

const answers = {
  ping: () => "Pong!",
  "User Info": ({ targetUser }) =>
    `${targetUser.username} has the ID ${targetUser.id}`,
  "Quote Message": ({ targetMessage }) =>
    targetMessage.content
      ? `> ${targetMessage.content.replaceAll("\n", "\n> ")}`
      : "That message has no text",
};

const handlers = {
  READY: async ({ applicationId, user }) => {
    await request("PUT", `/applications/${applicationId}/commands`, commands);
    console.log(`${user.globalName} is online`);
  },
  INTERACTION_CREATE: async ({ token: interactionToken, command }) => {
    if (!command) return;

    await request("POST", `/interactions/${interactionToken}/replies`, {
      content: answers[command.name](command).slice(0, 2000),
    });
  },
};
