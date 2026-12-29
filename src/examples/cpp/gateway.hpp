#pragma once

#include <ixwebsocket/IXNetSystem.h>
#include <ixwebsocket/IXWebSocket.h>

#include <algorithm>
#include <array>
#include <atomic>
#include <chrono>
#include <cstdlib>
#include <functional>
#include <iostream>
#include <mutualzz/api_types.hpp>
#include <nlohmann/json.hpp>
#include <string>
#include <thread>

using json = nlohmann::json;
using mutualzz::GatewayOpcodes;
using EventHandler = std::function<void(const std::string&, const json&)>;

inline void handle(const EventHandler& handleEvent, const std::string& name,
                   const json& data) {
  try {
    handleEvent(name, data);
  } catch (const std::exception& error) {
    std::cerr << error.what() << std::endl;
  }
}

inline int listen(const EventHandler& handleEvent, const std::string& token) {
  using Clock = std::chrono::steady_clock;

  std::atomic<int> heartbeatInterval = 0;
  std::atomic<int> closeCode = 0;
  std::atomic<bool> closed = false;

  ix::WebSocket socket;
  socket.setUrl(std::string(mutualzz::GatewayURL) +
                "/?encoding=json&compress=none");
  socket.setExtraHeaders({{"User-Agent", "my-first-bot"}});
  socket.disableAutomaticReconnection();
  socket.setOnMessageCallback([&](const ix::WebSocketMessagePtr& message) {
    if (message->type == ix::WebSocketMessageType::Error) {
      std::cerr << message->errorInfo.reason << std::endl;
      closed = true;
    }
    if (message->type == ix::WebSocketMessageType::Close) {
      closeCode = message->closeInfo.code;
      closed = true;
    }
    if (message->type != ix::WebSocketMessageType::Message) return;

    const json payload = json::parse(message->str);
    const GatewayOpcodes opcode = payload["op"];

    if (opcode == GatewayOpcodes::Hello) {
      const json login = {{"op", GatewayOpcodes::Identify},
                          {"d", {{"token", "Bot " + token}}}};
      socket.sendText(login.dump());
      heartbeatInterval = payload["d"]["heartbeatInterval"].get<int>();
    }

    if (opcode == GatewayOpcodes::Dispatch) {
      const std::string name = payload["t"];
      std::thread(handle, handleEvent, name, payload["d"]).detach();
    }
  });
  socket.start();

  auto lastHeartbeat = Clock::now();
  while (!closed) {
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
    const std::chrono::milliseconds interval(heartbeatInterval);
    if (interval.count() == 0 || Clock::now() - lastHeartbeat < interval)
      continue;

    socket.sendText(json{{"op", GatewayOpcodes::Heartbeat}}.dump());
    lastHeartbeat = Clock::now();
  }
  return closeCode;
}

inline void connect(const EventHandler& handleEvent) {
  constexpr std::array finalCloseCodes = {4004, 4009, 4010};

  const char* token = std::getenv("BOT_TOKEN");
  if (!token) {
    std::cerr << "BOT_TOKEN is missing" << std::endl;
    return;
  }

  ix::initNetSystem();
  while (true) {
    const int code = listen(handleEvent, token);
    if (std::ranges::find(finalCloseCodes, code) != finalCloseCodes.end()) {
      std::cerr << "The gateway refused the bot (" << code << ")" << std::endl;
      return;
    }
    std::this_thread::sleep_for(std::chrono::seconds(5));
  }
}
