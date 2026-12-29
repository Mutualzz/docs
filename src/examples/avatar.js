import { readFile } from "node:fs/promises";

const form = new FormData();
form.append(
  "avatar",
  new Blob([await readFile("avatar.png")], { type: "image/png" }),
  "avatar.png",
);

await fetch("https://api.mutualzz.com/@me", {
  method: "PATCH",
  headers: {
    authorization: `Bot ${process.env.BOT_TOKEN}`,
    "user-agent": "my-first-bot",
  },
  body: form,
});
