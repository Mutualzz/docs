cmake_minimum_required(VERSION 3.24)
project(my-game CXX)

include(FetchContent)
FetchContent_Declare(
  mutualzz-rpc
  URL https://git.mutualzz.com/mutualzz/mutualzz/releases/download/rpc-v1.1.0/mutualzz-rpc-cpp-1.1.0.tar.gz)
FetchContent_MakeAvailable(mutualzz-rpc)

find_package(Threads REQUIRED)

add_executable(my-game main.cpp)
target_link_libraries(my-game PRIVATE mutualzz::rpc Threads::Threads)
