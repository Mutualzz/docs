import { readFile } from "node:fs/promises";

const sendFile = async (channelId, content, path, type) => {
  const form = new FormData();
  form.append("content", content);
  form.append(
    "attachments",
    new Blob([await readFile(path)], { type }),
    path.split("/").at(-1),
  );

  const response = await fetch(`${API_URL}/channels/${channelId}/messages`, {
    method: "POST",
    headers: { authorization: `Bot ${token}`, "user-agent": "my-first-bot" },
    body: form,
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${response.status}: ${text}`);
  return JSON.parse(text);
};
