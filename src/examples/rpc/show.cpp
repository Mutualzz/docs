#include <chrono>
#include <iostream>
#include <mutualzz/rpc.hpp>
#include <string>

int main() {
  mutualzz::rpc::Options options;
  options.clientId = "YOUR_APPLICATION_ID";
  mutualzz::rpc::Client rpc(options);

  mutualzz::rpc::Timestamps timestamps;
  timestamps.start = std::chrono::duration_cast<std::chrono::milliseconds>(
                         std::chrono::system_clock::now().time_since_epoch())
                         .count();

  mutualzz::rpc::Activity activity;
  activity.name = "My Game";
  activity.details = "Level 3";
  activity.state = "Exploring the caves";
  activity.timestamps = timestamps;

  std::string error;
  if (!rpc.connect(&error) || !rpc.setActivity(&activity, std::nullopt, &error)) {
    std::cerr << error << "\n";
    return 1;
  }

  std::cout << "Your activity is showing. Press Enter to stop.\n";
  std::cin.get();
}
