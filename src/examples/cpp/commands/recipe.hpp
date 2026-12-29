#pragma once

#include <algorithm>
#include <cctype>
#include <map>

#include "../command.hpp"
#include "../interactions.hpp"

using mutualzz::ApplicationCommandOptionType;

inline const std::map<std::string, int> cookingMinutes = {
    {"Pancakes", 20},
    {"Pan Pizza", 45},
    {"Lasagna", 90},
    {"Tomato Soup", 30},
};

inline std::string toLowercase(std::string text) {
  std::ranges::transform(text, text.begin(), [](unsigned char letter) {
    return static_cast<char>(std::tolower(letter));
  });
  return text;
}

inline void suggestDishes(const json& interaction) {
  const std::string text =
      toLowercase(readOptions(interaction).value("dish", ""));
  json choices = json::array();
  for (const auto& [dish, minutes] : cookingMinutes)
    if (choices.size() < 25 &&
        toLowercase(dish).find(text) != std::string::npos)
      choices.push_back({{"name", dish}, {"value", dish}});

  const std::string token = interaction["token"];
  request("POST", Routes::interactionChoices(token), {{"choices", choices}});
}

inline void runRecipe(const json& interaction) {
  const std::string dish = readOptions(interaction)["dish"];
  const auto found = cookingMinutes.find(dish);
  const std::string content =
      found == cookingMinutes.end()
          ? "I don't know that dish"
          : std::format("{} takes {} minutes", dish, found->second);
  reply(interaction, {{"content", content}});
}

inline json recipeData() {
  const json dish = {
      {"type", ApplicationCommandOptionType::String},
      {"name", "dish"},
      {"description", "Which dish"},
      {"required", true},
      {"autocomplete", true},
  };
  return {
      {"name", "recipe"},
      {"description", "Look up a recipe"},
      {"options", json::array({dish})},
  };
}

inline const Command recipe = {
    .data = recipeData(),
    .run = runRecipe,
    .autocomplete = suggestDishes,
};
