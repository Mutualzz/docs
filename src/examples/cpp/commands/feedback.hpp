#pragma once

#include <iostream>

#include "../command.hpp"
#include "../interactions.hpp"

using mutualzz::ComponentType;
using mutualzz::MessageFlags;
using mutualzz::ModalFieldStyle;

inline void askForFeedback(const json& interaction) {
  const json text = {
      {"type", ComponentType::TextInput},
      {"style", ModalFieldStyle::Paragraph},
      {"customId", "text"},
      {"label", "What should we change?"},
      {"maxLength", 1000},
  };
  openModal(interaction, {{"customId", "feedback:send"},
                          {"title", "Feedback"},
                          {"fields", json::array({text})}});
}

inline void saveFeedback(const json& interaction) {
  const std::string username = interaction["user"]["username"];
  for (const auto& field : interaction["modal"]["values"])
    if (field["customId"] == "text")
      std::cout << username << ": " << field["value"].get<std::string>()
                << std::endl;

  reply(interaction, {{"content", "Thanks, we got it."},
                      {"flags", toText(MessageFlags::Ephemeral)}});
}

inline const Command feedback = {
    .data = {{"name", "feedback"}, {"description", "Tell us what you think"}},
    .run = askForFeedback,
    .modal = saveFeedback,
};
