#pragma once

#include <chrono>

#include "../command.hpp"
#include "../interactions.hpp"

using mutualzz::ApplicationCommandOptionType;
using mutualzz::ApplicationIntegrationType;
using mutualzz::MessageFlags;
using mutualzz::PermissionFlags;

inline std::string timeOut(const std::string& spaceId,
                           const std::string& userId, int minutes) {
  const auto until = std::chrono::floor<std::chrono::seconds>(
      std::chrono::system_clock::now() + std::chrono::minutes(minutes));

  try {
    request("PATCH", Routes::spaceMemberTimeout(spaceId, userId),
            {{"timeoutUntil", std::format("{:%FT%TZ}", until)}});
    return std::format("<@{}> can talk again in {} minutes.", userId, minutes);
  } catch (const RequestError& error) {
    if (error.status != 403) throw;
    return "I can't time out that person. Check that I have the Moderate "
           "Members permission and that my role is above theirs.";
  }
}

inline void runTimeout(const json& interaction) {
  const json options = readOptions(interaction);
  const std::string content = timeOut(interaction["spaceId"], options["who"],
                                      options.value("minutes", 10));
  reply(interaction,
        {{"content", content}, {"flags", toText(MessageFlags::Ephemeral)}});
}

inline json timeoutData() {
  const json who = {
      {"type", ApplicationCommandOptionType::User},
      {"name", "who"},
      {"description", "Who"},
      {"required", true},
  };
  const json minutes = {
      {"type", ApplicationCommandOptionType::Integer},
      {"name", "minutes"},
      {"description", "For how long, 10 minutes by default"},
      {"minValue", 1},
      {"maxValue", 1440},
  };
  return {
      {"name", "timeout"},
      {"description", "Time someone out"},
      {"defaultPermissions", toText(PermissionFlags::ModerateMembers)},
      {"integrationTypes",
       json::array({ApplicationIntegrationType::SpaceInstall})},
      {"options", json::array({who, minutes})},
  };
}

inline const Command timeout = {.data = timeoutData(), .run = runTimeout};
