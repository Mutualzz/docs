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
  triesLeft = 3,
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

  const secondsToWait = Number(response.headers.get("retry-after"));
  if (response.status === 429 && secondsToWait && triesLeft > 0) {
    await new Promise((resolve) => setTimeout(resolve, secondsToWait * 1000));
    return request(method, route, body, triesLeft - 1);
  }

  const text = await response.text();
  if (!response.ok) throw new RequestError(response.status, text);
  return (text ? JSON.parse(text) : undefined) as Result;
};
