std::atomic<unsigned long long> botId = 0;

void handleEvent(const std::string& name, const json& data) {
  if (name == GatewayDispatchEvents::Ready) {
    botId = std::stoull(data["user"]["id"].get<std::string>());
    registerCommands(data);
  }
  if (name == GatewayDispatchEvents::MessageCreate) answerMention(data, std::to_string(botId));
  if (name == GatewayDispatchEvents::InteractionCreate) answer(data);
}
