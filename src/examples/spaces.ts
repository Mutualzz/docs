const spaceId = "7123456789012340004";
const channelId = "7123456789012340005";
const userId = "7123456789012340006";
const roleId = "7123456789012340007";
const tagId = "7123456789012340008";
const threadId = "7123456789012340009";
const messageId = "7123456789012340001";

export const role = {
  id: roleId,
  name: "Moderator",
  spaceId,
  color: "#99aab5",
  position: 3,
  allow: "3584",
  deny: "0",
  hoist: true,
  mentionable: false,
  botUserId: null,
};

export const member = {
  spaceId,
  userId,
  nickname: "Sam",
  timeoutUntil: null,
  joinedAt: "2026-12-28T12:00:00.000+00:00",
  user: { id: userId, username: "sam", globalName: "Sam", flags: "0" },
};

export const channel = {
  id: channelId,
  type: 0,
  spaceId,
  name: "general",
  topic: "Talk about anything",
  parentId: null,
  position: 0,
  nsfw: false,
  rateLimitPerUser: 0,
};

export const timeout = { timeoutUntil: "2026-12-28T13:00:00Z" };

export const ban = { reason: "Spam", deleteMessageTimeframe: 3600 };

export const thread = { name: "Weekend plans", autoArchiveMinutes: 4320 };

export const messageThread = { name: "About this message", messageId };

export const threadCreated = {
  id: threadId,
  type: 5,
  spaceId,
  parentId: channelId,
  name: "Weekend plans",
  thread: {
    ownerId: userId,
    archived: false,
    locked: false,
    autoArchiveMinutes: 4320,
    messageCount: 0,
    memberCount: 1,
    appliedTagIds: [],
  },
};

export const threadArchived = { archived: true };

export const forumPost = {
  name: "How do I change my nickname?",
  content: "I looked everywhere and can't find it.",
  appliedTagIds: [tagId],
};

export const profile = {
  bio: "I roll dice. Try **/roll**.",
  pronouns: "it/its",
  banner: null,
};

export const invalid = {
  message: "Invalid request data",
  errors: [{ path: "timeoutUntil", message: "Invalid timeout end" }],
};
