#pragma once

#include <ixwebsocket/IXHttpClient.h>

#include <chrono>
#include <cstdlib>
#include <format>
#include <mutualzz/api_types.hpp>
#include <nlohmann/json.hpp>
#include <stdexcept>
#include <string>
#include <thread>

using json = nlohmann::json;
using mutualzz::Routes;

struct RequestError : std::runtime_error {
  int status;

  RequestError(int status, const std::string& message)
      : std::runtime_error(std::format("{}: {}", status, message)),
        status(status) {}
};

inline json send(const std::string& method, const std::string& route,
                 const std::string& body, const std::string& contentType,
                 int triesLeft = 3) {
  ix::HttpClient client;
  const auto args = client.createRequest();
  args->extraHeaders["Authorization"] =
      std::format("Bot {}", std::getenv("BOT_TOKEN"));
  args->extraHeaders["User-Agent"] = "my-first-bot";
  args->extraHeaders["Content-Type"] = contentType;

  const auto response = client.request(
      std::string(mutualzz::APIBaseURL) + route, method, body, args);

  const std::string wait = response->headers["Retry-After"];
  if (response->statusCode == 429 && !wait.empty() && triesLeft > 0) {
    std::this_thread::sleep_for(std::chrono::seconds(std::stoi(wait)));
    return send(method, route, body, contentType, triesLeft - 1);
  }

  if (response->statusCode < 200 || response->statusCode > 299)
    throw RequestError(response->statusCode,
                       response->body + response->errorMsg);
  return response->body.empty() ? json() : json::parse(response->body);
}

inline json request(const std::string& method, const std::string& route,
                    const json& body = nullptr) {
  return send(method, route, body.is_null() ? "" : body.dump(),
              "application/json");
}

class Form {
 public:
  void add(const std::string& name, const std::string& value) {
    body += std::format(
        "--{}\r\nContent-Disposition: form-data; name=\"{}\"\r\n\r\n{}\r\n",
        boundary, name, value);
  }

  void addFile(const std::string& name, const std::string& fileName,
               const std::string& type, const std::string& bytes) {
    body += std::format(
        "--{}\r\nContent-Disposition: form-data; name=\"{}\"; "
        "filename=\"{}\"\r\nContent-Type: {}\r\n\r\n{}\r\n",
        boundary, name, fileName, type, bytes);
  }

  json send(const std::string& method, const std::string& route) const {
    return ::send(method, route, body + std::format("--{}--\r\n", boundary),
                  "multipart/form-data; boundary=" + boundary);
  }

 private:
  const std::string boundary = "my-first-bot-7c1f0e5a92d84b36";
  std::string body;
};
