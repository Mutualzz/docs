import {
  type GatewayDispatchDataMap,
  type GatewayDispatchEvent,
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
  let heartbeat: NodeJS.Timeout | undefined;

  const send = (payload: GatewaySendPayload) =>
    socket.send(JSON.stringify(payload));

  socket.addEventListener("message", ({ data }) => {
    const text =
      typeof data === "string" ? data : new TextDecoder().decode(data);
    const payload = JSON.parse(text) as GatewayReceivePayload;

    if (payload.op === GatewayOpcodes.Hello) {
      send({
        op: GatewayOpcodes.Identify,
        d: { token: `Bot ${process.env.BOT_TOKEN}` },
      });
      heartbeat = setInterval(
        () => send({ op: GatewayOpcodes.Heartbeat }),
        payload.d.heartbeatInterval,
      );
    }

    if (payload.op === GatewayOpcodes.Dispatch)
      void handle(handlers, payload.t, payload.d);
  });

  socket.addEventListener("error", () => console.error("Connection failed"));
  socket.addEventListener("close", ({ code }) => {
    clearInterval(heartbeat);
    if (FINAL_CLOSE_CODES.includes(code))
      throw new Error(`The gateway refused the bot (${code})`);
    setTimeout(() => connect(handlers), 5000);
  });
};
