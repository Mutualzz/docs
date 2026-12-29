#include "api.hpp"
#include "gateway.hpp"

using mutualzz::GatewayDispatchEvents;
using mutualzz::InteractionType;

void registerCommands(const json& ready) {
  const std::string applicationId = ready["applicationId"];
  const json commands = json::array({
      {{"name", "ping"}, {"description", "Check that the bot works"}},
  });
  request("PUT", Routes::applicationCommands(applicationId), commands);

  const std::string botName = ready["user"]["globalName"];
  std::cout << botName << " is online" << std::endl;
}

void answer(const json& interaction) {
  if (interaction["type"] != InteractionType::Command) return;
  if (interaction["command"]["name"] != "ping") return;

  const std::string token = interaction["token"];
  request("POST", Routes::interactionReplies(token), {{"content", "Pong!"}});
}

void handleEvent(const std::string& name, const json& data) {
  if (name == GatewayDispatchEvents::Ready) registerCommands(data);
  if (name == GatewayDispatchEvents::InteractionCreate) answer(data);
}

int main() {
  connect(handleEvent);
  return 1;
}
