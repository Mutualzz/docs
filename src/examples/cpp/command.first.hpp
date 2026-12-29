#pragma once

#include <functional>
#include <nlohmann/json.hpp>

using json = nlohmann::json;

struct Command {
  json data;
  std::function<void(const json&)> run;
};
