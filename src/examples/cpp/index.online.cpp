#include "gateway.hpp"

void handleEvent(const std::string& name, const json& data) {
  if (name != mutualzz::GatewayDispatchEvents::Ready) return;

  const std::string botName = data["user"]["globalName"];
  std::cout << botName << " is online" << std::endl;
}

int main() {
  connect(handleEvent);
  return 1;
}
