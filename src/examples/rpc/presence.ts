import { MutualzzRpc, type RpcActivity } from "@mutualzz/rpc";

const rpc = new MutualzzRpc({ clientId: "YOUR_APPLICATION_ID" });
let activity: RpcActivity | null = null;
let sentActivity: RpcActivity | null = null;

rpc.on("error", () => {});
rpc.on("close", () => {
  sentActivity = null;
});

export const showActivity = (nextActivity: RpcActivity | null) => {
  activity = nextActivity;
};

const update = async () => {
  const nextActivity = activity;

  if (nextActivity !== sentActivity) {
    try {
      await rpc.setActivity(nextActivity);
      sentActivity = nextActivity;
    } catch {
      rpc.disconnect();
    }
  }

  setTimeout(update, 5000);
};

void update();
