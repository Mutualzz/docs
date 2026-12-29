#pragma once

#include <nlohmann/json.hpp>
#include <string>

using json = nlohmann::json;

struct ReadCommand {
  std::string name;
  json options;
};

inline ReadCommand readCommand(const json& command) {
  const std::string name = command["name"];
  json values = json::object();

  for (const auto& option : command["options"]) {
    if (option.contains("options")) {
      const auto inner = readCommand(option);
      return {name + " " + inner.name, inner.options};
    }
    const std::string optionName = option["name"];
    values[optionName] =
        option.contains("values") ? option["values"] : option["value"];
  }

  return {name, values};
}
