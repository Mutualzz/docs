#pragma once

#include <random>

#include "../command.hpp"
#include "../interactions.hpp"

using mutualzz::ButtonStyle;
using mutualzz::ComponentType;

inline json flip() {
  std::random_device random;
  const json again = {
      {"type", ComponentType::Button},
      {"style", ButtonStyle::Primary},
      {"label", "Flip again"},
      {"customId", "coin:again"},
  };
  return {
      {"content", random() % 2 == 0 ? "Heads" : "Tails"},
      {"components", json::array({json::array({again})})},
  };
}

inline const Command coin = {
    .data = {{"name", "coin"}, {"description", "Flip a coin"}},
    .run = [](const json& interaction) { reply(interaction, flip()); },
    .component =
        [](const json& interaction) { changeMessage(interaction, flip()); },
};
