import type { Command } from "../command.ts";
import { ping } from "./ping.ts";
import { roll } from "./roll.ts";

export const commands: Command[] = [ping, roll];
