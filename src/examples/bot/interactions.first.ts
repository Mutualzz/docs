import {
  type APICommandInteraction,
  type APIInteraction,
  ApplicationCommandType,
  type InteractionOptionValue,
  type RESTPostAPIInteractionRepliesJSONBody,
  Routes,
} from "@mutualzz/api-types";
import { request } from "./api.ts";

export const reply = async (
  { token }: APIInteraction,
  body: RESTPostAPIInteractionRepliesJSONBody,
) => {
  await request("POST", Routes.interactionReplies(token), body);
};

export const readOptions = ({ command }: APICommandInteraction) => {
  const options: Record<string, InteractionOptionValue> = {};
  if (command.type !== ApplicationCommandType.Slash) return options;

  for (const option of command.options)
    if ("value" in option) options[option.name] = option.value;
  return options;
};
