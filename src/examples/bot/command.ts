import type {
  APIAutocompleteInteraction,
  APICommandInteraction,
  APIComponentInteraction,
  APIModalInteraction,
  CommandInput,
  ContextCommandInput,
} from "@mutualzz/api-types";

export interface Command {
  data: CommandInput | ContextCommandInput;
  run: (interaction: APICommandInteraction) => Promise<void>;
  component?: (interaction: APIComponentInteraction) => Promise<void>;
  modal?: (interaction: APIModalInteraction) => Promise<void>;
  autocomplete?: (interaction: APIAutocompleteInteraction) => Promise<void>;
}
