#pragma once

#include <random>

#include "../command.hpp"
#include "../interactions.hpp"

using mutualzz::ApplicationCommandOptionType;

inline void runRoll(const json& interaction) {
  std::random_device random;

  const int sides = readOptions(interaction).value("sides", 6);
  const int result = std::uniform_int_distribution(1, sides)(random);
  reply(interaction,
        {{"content", std::format("You rolled {} out of {}", result, sides)}});
}

inline json rollData() {
  const json sides = {
      {"type", ApplicationCommandOptionType::Integer},
      {"name", "sides"},
      {"description", "How many sides, 6 by default"},
      {"minValue", 2},
      {"maxValue", 100},
  };
  return {
      {"name", "roll"},
      {"description", "Roll a die"},
      {"options", json::array({sides})},
  };
}

inline const Command roll = {.data = rollData(), .run = runRoll};
