import { readFile } from "node:fs/promises";
import { basename } from "node:path";
import {
  type RESTPostAPIChannelMessagesResult,
  Routes,
} from "@mutualzz/api-types";
import { request } from "./api.ts";

export const sendFile = async (
  channelId: string,
  content: string,
  file: string,
  type: string,
) => {
  const form = new FormData();
  form.append("content", content);
  form.append(
    "attachments",
    new Blob([await readFile(file)], { type }),
    basename(file),
  );

  return request<RESTPostAPIChannelMessagesResult>(
    "POST",
    Routes.channelMessages(channelId),
    form,
  );
};
