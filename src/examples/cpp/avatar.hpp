#pragma once

#include <fstream>
#include <iterator>

#include "api.hpp"

inline void changeAvatar() {
  std::ifstream file("avatar.png", std::ios::binary);
  if (!file) throw std::runtime_error("Can't open avatar.png");
  const std::string picture(std::istreambuf_iterator<char>(file), {});

  Form form;
  form.addFile("avatar", "avatar.png", "image/png", picture);
  form.send("PATCH", Routes::currentUser());
}
