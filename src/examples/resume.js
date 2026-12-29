let session = null;

const connect = () => {
  const socket = new WebSocket(`${GATEWAY_URL}/?encoding=json&compress=none`, {
    headers: { "user-agent": "my-first-bot" },
  });
  socket.binaryType = "arraybuffer";
  let heartbeat;
  let answered = true;
  let finished = false;

  const send = (op, data) => socket.send(JSON.stringify({ op, d: data }));

  const reconnect = () => {
    if (finished) return;
    finished = true;
    clearInterval(heartbeat);
    socket.close();
    setTimeout(connect, 5000);
  };

  const sendHeartbeat = () => {
    if (!answered) return reconnect();
    answered = false;
    send(1, {});
  };

  socket.addEventListener("message", async ({ data }) => {
    if (finished) return;
    const text =
      typeof data === "string" ? data : new TextDecoder().decode(data);
    const { op, t: event, s: sequence, d: payload } = JSON.parse(text);

    if (op === 5) session = null;
    if (op === 7) answered = true;

    if (op === 6) {
      if (session) send(3, { token: `Bot ${token}`, ...session });
      else send(2, { token: `Bot ${token}` });
      heartbeat = setInterval(sendHeartbeat, payload.heartbeatInterval);
    }

    if (op === 0) {
      if (event === "READY") session = { sessionId: payload.sessionId, seq: 0 };
      session.seq = Math.max(session.seq, sequence);
      await handlers[event]?.(payload).catch(console.error);
    }
  });

  socket.addEventListener("error", () => console.error("Connection failed"));
  socket.addEventListener("close", ({ code }) => {
    if ([4004, 4009, 4010].includes(code))
      throw new Error(`The gateway refused the bot (${code})`);
    reconnect();
  });
};
