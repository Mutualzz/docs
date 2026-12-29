import type {
  APICommandInteraction,
  CommandInput,
  ContextCommandInput,
} from "@mutualzz/api-types";

export interface Command {
  data: CommandInput | ContextCommandInput;
  run: (interaction: APICommandInteraction) => Promise<void>;
}
