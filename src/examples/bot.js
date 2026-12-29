const API_URL = "https://api.mutualzz.com";
const GATEWAY_URL = "wss://gateway.mutualzz.com";
const token = process.env.BOT_TOKEN;

const request = async (method, path, body) => {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      authorization: `Bot ${token}`,
      "content-type": "application/json",
      "user-agent": "my-first-bot",
    },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${response.status}: ${text}`);
  return text ? JSON.parse(text) : null;
};

const commands = [{ name: "ping", description: "Check that the bot works" }];

const handlers = {
  READY: async ({ applicationId, user }) => {
    await request("PUT", `/applications/${applicationId}/commands`, commands);
    console.log(`${user.globalName} is online`);
  },
  INTERACTION_CREATE: async ({ token: interactionToken, command }) => {
    if (command?.name === "ping")
      await request("POST", `/interactions/${interactionToken}/replies`, {
        content: "Pong!",
      });
  },
};

const connect = () => {
  const socket = new WebSocket(`${GATEWAY_URL}/?encoding=json&compress=none`, {
    headers: { "user-agent": "my-first-bot" },
  });
  socket.binaryType = "arraybuffer";
  let heartbeat;

  const send = (op, data) => socket.send(JSON.stringify({ op, d: data }));

  socket.addEventListener("message", async ({ data }) => {
    const text =
      typeof data === "string" ? data : new TextDecoder().decode(data);
    const { op, t: event, d: payload } = JSON.parse(text);

    if (op === 6) {
      send(2, { token: `Bot ${token}` });
      heartbeat = setInterval(() => send(1, {}), payload.heartbeatInterval);
    }

    if (op === 0) await handlers[event]?.(payload).catch(console.error);
  });

  socket.addEventListener("error", () => console.error("Connection failed"));
  socket.addEventListener("close", ({ code }) => {
    clearInterval(heartbeat);
    if ([4004, 4009, 4010].includes(code))
      throw new Error(`The gateway refused the bot (${code})`);
    setTimeout(connect, 5000);
  });
};

connect();
