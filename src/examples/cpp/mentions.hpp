#pragma once

#include <algorithm>

#include "api.hpp"

inline void answerMention(const json& message, const std::string& botId) {
  const json mentions = message.value("mentions", json::array());
  const bool mentionsMe = std::ranges::any_of(
      mentions, [&](const json& mention) { return mention["id"] == botId; });
  if (message["authorId"] == botId || !mentionsMe) return;

  const std::string channelId = message["channelId"];
  request("POST", Routes::channelMessages(channelId),
          {{"content", "You called?"},
           {"repliedToId", message["id"]},
           {"mentionReply", false}});
}
