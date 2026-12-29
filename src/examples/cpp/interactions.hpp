#pragma once

#include "api.hpp"

inline void reply(const json& interaction, const json& body) {
  const std::string token = interaction["token"];
  request("POST", Routes::interactionReplies(token), body);
}

inline void changeMessage(const json& interaction, const json& body) {
  const std::string token = interaction["token"];
  request("PATCH", Routes::interactionMessage(token), body);
}

inline void openModal(const json& interaction, const json& body) {
  const std::string token = interaction["token"];
  request("POST", Routes::interactionModal(token), body);
}

inline json readOptions(const json& interaction) {
  json options = json::object();
  for (const auto& option :
       interaction["command"].value("options", json::array()))
    if (option.contains("value"))
      options[option["name"].get<std::string>()] = option["value"];
  return options;
}
