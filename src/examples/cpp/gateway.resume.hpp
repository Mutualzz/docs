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

struct Session {
  std::string id;
  int lastSequence = 0;
};

inline json createLogin(const std::string& token, const Session& session) {
  json data = {{"token", "Bot " + token}};
  if (session.id.empty())
    return {{"op", GatewayOpcodes::Identify}, {"d", data}};

  data["sessionId"] = session.id;
  data["seq"] = session.lastSequence;
  return {{"op", GatewayOpcodes::Resume}, {"d", data}};
}

inline void handle(const EventHandler& handleEvent, const std::string& name,
                   const json& data) {
  try {
    handleEvent(name, data);
  } catch (const std::exception& error) {
    std::cerr << error.what() << std::endl;
  }
}

inline int listen(const EventHandler& handleEvent, const std::string& token,
                  Session& session) {
  using Clock = std::chrono::steady_clock;

  std::atomic<int> heartbeatInterval = 0;
  std::atomic<int> closeCode = 0;
  std::atomic<bool> closed = false;
  std::atomic<bool> answered = true;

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

    if (opcode == GatewayOpcodes::InvalidSession) session = {};
    if (opcode == GatewayOpcodes::HeartbeatAck) answered = true;

    if (opcode == GatewayOpcodes::Hello) {
      socket.sendText(createLogin(token, session).dump());
      heartbeatInterval = payload["d"]["heartbeatInterval"].get<int>();
    }

    if (opcode == GatewayOpcodes::Dispatch) {
      const std::string name = payload["t"];
      if (name == mutualzz::GatewayDispatchEvents::Ready)
        session = {payload["d"]["sessionId"], 0};
      session.lastSequence =
          std::max(session.lastSequence, payload["s"].get<int>());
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

    if (!answered) break;
    answered = false;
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
  Session session;
  while (true) {
    const int code = listen(handleEvent, token, session);
    if (std::ranges::find(finalCloseCodes, code) != finalCloseCodes.end()) {
      std::cerr << "The gateway refused the bot (" << code << ")" << std::endl;
      return;
    }
    std::this_thread::sleep_for(std::chrono::seconds(5));
  }
}
