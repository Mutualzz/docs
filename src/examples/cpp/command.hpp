#pragma once

#include <functional>
#include <nlohmann/json.hpp>

using json = nlohmann::json;
using InteractionHandler = std::function<void(const json&)>;

struct Command {
  json data;
  InteractionHandler run;
  InteractionHandler component = nullptr;
  InteractionHandler modal = nullptr;
  InteractionHandler autocomplete = nullptr;
};
