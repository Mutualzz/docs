import type { GatewayBotReadyPayload } from "@mutualzz/types";

const token = "Bot your-token";
const spaceId = "7123456789012340004";

export const messageCreated = {
  op: 0,
  t: "MESSAGE_CREATE",
  s: 42,
  d: {
    id: "7123456789012340001",
    spaceId,
    channelId: "7123456789012340005",
    authorId: "7123456789012340006",
    content: "Hello!",
  },
};

export const hello = { op: 6, d: { heartbeatInterval: 45000 } };

export const identify = { token };

export const ready = {
  op: 0,
  t: "READY",
  s: 0,
  d: {
    sessionId: "5f0c2b1e-8a4d-4c57-9b3e-2d6f1a7c9e10",
    applicationId: "7123456789012340003",
    user: { id: "7123456789012340003", username: "helper4821" },
    spaces: [],
  } satisfies Record<keyof GatewayBotReadyPayload, unknown>,
};

export const resume = {
  token,
  sessionId: "5f0c2b1e-8a4d-4c57-9b3e-2d6f1a7c9e10",
  seq: 42,
};

export const membersRequest = { nonce: "search-1", spaceId, query: "rob" };

export const membersAnswer = {
  op: 0,
  t: "SPACE_MEMBERS_CHUNK",
  s: 43,
  d: { nonce: "search-1", ok: true, spaceId, members: [], notFound: [] },
};

export const presence = {
  status: "idle",
  activities: [{ type: "custom", state: "Watching the queue" }],
};

export const typing = { channelId: "7123456789012340005" };
