#pragma once

#include <vector>

#include "../command.hpp"
#include "ping.hpp"
#include "roll.hpp"

inline const std::vector<Command> commands = {ping, roll};
