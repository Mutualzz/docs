cmake_minimum_required(VERSION 3.24)
project(my-first-bot CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(USE_TLS ON)

include(FetchContent)
FetchContent_Declare(
  ixwebsocket
  GIT_REPOSITORY https://github.com/machinezone/IXWebSocket.git
  GIT_TAG v13.0.0
  GIT_SHALLOW TRUE)
FetchContent_Declare(
  json
  URL https://github.com/nlohmann/json/releases/download/v3.12.0/json.tar.xz)
FetchContent_Declare(
  mutualzz-api-types
  URL https://git.mutualzz.com/mutualzz/mutualzz/releases/download/api-types-v0.1.0/mutualzz-api-types-cpp-0.1.0.tar.gz)
FetchContent_MakeAvailable(ixwebsocket json mutualzz-api-types)

add_executable(bot src/main.cpp)
target_link_libraries(
  bot PRIVATE ixwebsocket mutualzz::api-types nlohmann_json::nlohmann_json)
