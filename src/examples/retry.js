const request = async (method, path, body, triesLeft = 3) => {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      authorization: `Bot ${token}`,
      "content-type": "application/json",
      "user-agent": "my-first-bot",
    },
    body: JSON.stringify(body),
  });

  const secondsToWait = Number(response.headers.get("retry-after"));
  if (response.status === 429 && secondsToWait && triesLeft > 0) {
    await new Promise((resolve) => setTimeout(resolve, secondsToWait * 1000));
    return request(method, path, body, triesLeft - 1);
  }

  const text = await response.text();
  if (!response.ok) throw new Error(`${response.status}: ${text}`);
  return text ? JSON.parse(text) : null;
};
