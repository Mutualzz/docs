import {
  type GatewayDispatchDataMap,
  type GatewayDispatchEvent,
  GatewayDispatchEvents,
  GatewayOpcodes,
  type GatewayReceivePayload,
  type GatewaySendPayload,
  GatewayURL,
} from "@mutualzz/api-types";

export type Handlers = {
  [Event in GatewayDispatchEvent]?: (
    data: GatewayDispatchDataMap[Event],
  ) => Promise<void>;
};

const FINAL_CLOSE_CODES = [4004, 4009, 4010];

let session: { sessionId: string; seq: number } | null = null;

const handle = async <Event extends GatewayDispatchEvent>(
  handlers: Handlers,
  event: Event,
  data: GatewayDispatchDataMap[Event],
) => {
  try {
    await handlers[event]?.(data);
  } catch (error) {
    console.error(error);
  }
};

export const connect = (handlers: Handlers) => {
  const socket = new WebSocket(`${GatewayURL}/?encoding=json&compress=none`, {
    headers: { "user-agent": "my-first-bot" },
  });
  socket.binaryType = "arraybuffer";
  const token = `Bot ${process.env.BOT_TOKEN}`;
  let heartbeat: NodeJS.Timeout | undefined;
  let answered = true;
  let finished = false;

  const send = (payload: GatewaySendPayload) =>
    socket.send(JSON.stringify(payload));

  const reconnect = () => {
    if (finished) return;
    finished = true;
    clearInterval(heartbeat);
    socket.close();
    setTimeout(() => connect(handlers), 5000);
  };

  const sendHeartbeat = () => {
    if (!answered) return reconnect();
    answered = false;
    send({ op: GatewayOpcodes.Heartbeat });
  };

  socket.addEventListener("message", ({ data }) => {
    if (finished) return;
    const text =
      typeof data === "string" ? data : new TextDecoder().decode(data);
    const payload = JSON.parse(text) as GatewayReceivePayload;

    if (payload.op === GatewayOpcodes.InvalidSession) session = null;
    if (payload.op === GatewayOpcodes.HeartbeatAck) answered = true;

    if (payload.op === GatewayOpcodes.Hello) {
      if (session)
        send({ op: GatewayOpcodes.Resume, d: { token, ...session } });
      else send({ op: GatewayOpcodes.Identify, d: { token } });
      heartbeat = setInterval(sendHeartbeat, payload.d.heartbeatInterval);
    }

    if (payload.op === GatewayOpcodes.Dispatch) {
      if (payload.t === GatewayDispatchEvents.Ready)
        session = { sessionId: payload.d.sessionId, seq: 0 };
      if (session) session.seq = Math.max(session.seq, payload.s);
      void handle(handlers, payload.t, payload.d);
    }
  });

  socket.addEventListener("error", () => console.error("Connection failed"));
  socket.addEventListener("close", ({ code }) => {
    if (FINAL_CLOSE_CODES.includes(code))
      throw new Error(`The gateway refused the bot (${code})`);
    reconnect();
  });
};
