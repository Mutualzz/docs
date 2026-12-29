var older = await Api.Request(
    HttpMethod.Get,
    $"{Routes.ChannelMessages(channelId)}?limit=100&before={oldestId}");
