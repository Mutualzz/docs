Presence presence;
std::thread([&presence] { presence.run(); }).detach();

mutualzz::rpc::Activity activity;
activity.name = "My Game";
activity.details = "Level 3";
presence.show(activity);
