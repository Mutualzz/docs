import type { APIMessage } from "@mutualzz/types";

const messageId = "7123456789012340001";
const userId = "7123456789012340006";

export const sent = { content: "Hello, **everyone** in this channel!" };

export const received = {
  id: messageId,
  type: 0,
  channelId: "7123456789012340005",
  spaceId: "7123456789012340004",
  authorId: userId,
  content: `Hi <@7123456789012340003>`,
  mentions: [{ type: "user", id: "7123456789012340003" }],
  attachments: [],
  edited: false,
} satisfies Partial<APIMessage>;

export const reply = {
  content: "On my way!",
  repliedToId: messageId,
  mentionReply: false,
};

export const edited = { content: "Never mind." };

export const normalEmoji = { emoji: { type: "unicode", value: "🎉" } };

export const customEmoji = {
  emoji: { type: "expression", id: "7123456789012345678" },
};

export const slowMode = {
  message: "Slowmode is on. You can send another message in 8 seconds.",
  errors: [{ path: "retryAfter", message: "8" }],
};
