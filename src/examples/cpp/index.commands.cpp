#include "commands/list.hpp"
#include "gateway.hpp"
#include "interactions.hpp"

using mutualzz::GatewayDispatchEvents;
using mutualzz::InteractionType;
using mutualzz::MessageFlags;

void registerCommands(const json& ready) {
  json data = json::array();
  for (const auto& command : commands) data.push_back(command.data);

  const std::string applicationId = ready["applicationId"];
  request("PUT", Routes::applicationCommands(applicationId), data);

  const std::string botName = ready["user"]["globalName"];
  std::cout << botName << " is online" << std::endl;
}

void answer(const json& interaction) {
  if (interaction["type"] != InteractionType::Command) return;

  const auto command =
      std::ranges::find_if(commands, [&](const Command& command) {
        return command.data["name"] == interaction["command"]["name"];
      });
  if (command == commands.end()) return;

  try {
    command->run(interaction);
  } catch (const std::exception& error) {
    std::cerr << error.what() << std::endl;
    reply(interaction, {{"content", "Something went wrong."},
                        {"flags", toText(MessageFlags::Ephemeral)}});
  }
}

void handleEvent(const std::string& name, const json& data) {
  if (name == GatewayDispatchEvents::Ready) registerCommands(data);
  if (name == GatewayDispatchEvents::InteractionCreate) answer(data);
}

int main() {
  connect(handleEvent);
  return 1;
}
