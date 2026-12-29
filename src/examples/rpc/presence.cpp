#pragma once

#include <chrono>
#include <mutex>
#include <mutualzz/rpc.hpp>
#include <optional>
#include <thread>
#include <utility>

class Presence {
 public:
  void show(std::optional<mutualzz::rpc::Activity> activity) {
    std::lock_guard lock(mutex_);
    activity_ = std::move(activity);
    changed_ = true;
  }

  void run() {
    mutualzz::rpc::Options options;
    options.clientId = "YOUR_APPLICATION_ID";
    mutualzz::rpc::Client rpc(options);
    auto sentAt = std::chrono::steady_clock::now();

    while (true) {
      std::optional<mutualzz::rpc::Activity> activity;
      bool changed;
      {
        std::lock_guard lock(mutex_);
        activity = activity_;
        changed = std::exchange(changed_, false);
      }

      const auto now = std::chrono::steady_clock::now();
      if (changed || (activity && now - sentAt > std::chrono::minutes(1))) {
        if (rpc.setActivity(activity ? &*activity : nullptr)) {
          sentAt = now;
        } else {
          rpc.disconnect();
          std::lock_guard lock(mutex_);
          changed_ = activity_.has_value();
        }
      }

      std::this_thread::sleep_for(std::chrono::seconds(5));
    }
  }

 private:
  std::mutex mutex_;
  std::optional<mutualzz::rpc::Activity> activity_;
  bool changed_ = false;
};
