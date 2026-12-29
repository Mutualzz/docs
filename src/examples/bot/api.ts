import { APIBaseURL } from "@mutualzz/api-types";

export class RequestError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(`${status}: ${message}`);
    this.status = status;
  }
}

export const request = async <Result = unknown>(
  method: string,
  route: string,
  body?: unknown,
): Promise<Result> => {
  const isForm = body instanceof FormData;
  const response = await fetch(APIBaseURL + route, {
    method,
    headers: {
      authorization: `Bot ${process.env.BOT_TOKEN}`,
      "user-agent": "my-first-bot",
      ...(!isForm && { "content-type": "application/json" }),
    },
    body: isForm ? body : JSON.stringify(body),
  });

  const text = await response.text();
  if (!response.ok) throw new RequestError(response.status, text);
  return (text ? JSON.parse(text) : undefined) as Result;
};
