#pragma once

#include <filesystem>
#include <fstream>
#include <iterator>

#include "api.hpp"

inline std::string readFile(const std::filesystem::path& path) {
  std::ifstream file(path, std::ios::binary);
  if (!file) throw std::runtime_error("Can't open " + path.string());
  return {std::istreambuf_iterator<char>(file), {}};
}

inline json sendFile(const std::string& channelId, const std::string& content,
                     const std::filesystem::path& file,
                     const std::string& type) {
  Form form;
  form.add("content", content);
  form.addFile("attachments", file.filename().string(), type, readFile(file));
  return form.send("POST", Routes::channelMessages(channelId));
}
