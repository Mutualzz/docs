#pragma once

#include "../command.hpp"
#include "../interactions.hpp"

inline const Command ping = {
    .data = {{"name", "ping"}, {"description", "Check that the bot works"}},
    .run =
        [](const json& interaction) {
          reply(interaction, {{"content", "Pong!"}});
        },
};
