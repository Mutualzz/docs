import {
  type APIMessage,
  type RESTPostAPIChannelMessagesJSONBody,
  Routes,
} from "@mutualzz/api-types";
import { request } from "./api.ts";

export const answerMention = async (
  { id, channelId, authorId, mentions = [] }: APIMessage,
  botId: string,
) => {
  const mentionsMe = mentions.some((mention) => mention.id === botId);
  if (authorId === botId || !mentionsMe) return;

  const body: RESTPostAPIChannelMessagesJSONBody = {
    content: "You called?",
    repliedToId: id,
    mentionReply: false,
  };
  await request("POST", Routes.channelMessages(channelId), body);
};
