#pragma once

#include "../command.hpp"
#include "../interactions.hpp"

using mutualzz::ApplicationCommandType;

inline void showUserInfo(const json& interaction) {
  const json& user = interaction["command"]["targetUser"];
  const std::string username = user["username"];
  const std::string id = user["id"];
  reply(interaction,
        {{"content", std::format("{} has the ID {}", username, id)}});
}

inline void quote(const json& interaction) {
  const json& message = interaction["command"]["targetMessage"];
  if (!message["content"].is_string() || message["content"] == "") {
    reply(interaction, {{"content", "That message has no text"}});
    return;
  }

  std::string text = "> ";
  int length = 2;
  for (const char letter : message["content"].get<std::string>()) {
    const bool startsCharacter = (letter & 0xC0) != 0x80;
    if (startsCharacter && ++length > 1998) break;
    text += letter;
    if (letter != '\n') continue;
    text += "> ";
    length += 2;
  }
  reply(interaction, {{"content", text}});
}

inline const Command userInfo = {
    .data = {{"type", ApplicationCommandType::User}, {"name", "User Info"}},
    .run = showUserInfo,
};

inline const Command quoteMessage = {
    .data = {{"type", ApplicationCommandType::Message},
             {"name", "Quote Message"}},
    .run = quote,
};
