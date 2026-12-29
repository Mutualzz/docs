let botId = "";

connect({
  READY: async ({ applicationId, user }) => {
    botId = user.id;
    // what you already have
  },
  MESSAGE_CREATE: (message) => answerMention(message, botId),
});
