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

void runCommand(const json& interaction) {
  const InteractionType type = interaction["type"];
  std::string name;
  if (type == InteractionType::Component)
    name = interaction["component"]["customId"];
  else if (type == InteractionType::Modal)
    name = interaction["modal"]["customId"];
  else
    name = interaction["command"]["name"];
  name = name.substr(0, name.find(':'));

  const auto command = std::ranges::find_if(
      commands,
      [&](const Command& command) { return command.data["name"] == name; });
  if (command == commands.end()) return;

  auto handler = command->run;
  if (type == InteractionType::Component) handler = command->component;
  if (type == InteractionType::Modal) handler = command->modal;
  if (type == InteractionType::Autocomplete) handler = command->autocomplete;
  if (handler) handler(interaction);
}

void answer(const json& interaction) {
  try {
    runCommand(interaction);
  } catch (const std::exception& error) {
    std::cerr << error.what() << std::endl;
    if (interaction["type"] == InteractionType::Autocomplete) return;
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
