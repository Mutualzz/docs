import { connect } from "./gateway.ts";

connect({
  READY: async ({ user }) => {
    console.log(`${user.globalName} is online`);
  },
});
