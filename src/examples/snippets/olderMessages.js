const older = await request(
  "GET",
  `${Routes.channelMessages(channelId)}?limit=100&before=${oldestId}`,
);
