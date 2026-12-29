let botId;

const handlers = {
  READY: async ({ applicationId, user }) => {
    botId = user.id;
    await request("PUT", `/applications/${applicationId}/commands`, commands);
    console.log(`${user.globalName} is online`);
  },
  INTERACTION_CREATE: async ({ token: interactionToken, command }) => {
    if (command?.name === "ping")
      await request("POST", `/interactions/${interactionToken}/replies`, {
        content: "Pong!",
      });
  },
  MESSAGE_CREATE: async ({ id, channelId, authorId, mentions = [] }) => {
    const mentionsMe = mentions.some((mention) => mention.id === botId);
    if (authorId === botId || !mentionsMe) return;

    await request("POST", `/channels/${channelId}/messages`, {
      content: "You called?",
      repliedToId: id,
      mentionReply: false,
    });
  },
};
