import { MutualzzRpc } from "@mutualzz/rpc";

const rpc = new MutualzzRpc({ clientId: "YOUR_APPLICATION_ID" });

rpc.on("error", (error: Error) => console.error(error.message));

await rpc.connect();
await rpc.setActivity({
  name: "My Game",
  details: "Level 3",
  state: "Exploring the caves",
  timestamps: { start: Date.now() },
});

console.log("Your activity is showing. Press Ctrl+C to stop.");
