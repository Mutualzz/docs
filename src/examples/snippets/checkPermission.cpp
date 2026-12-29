const auto allowed = static_cast<PermissionFlags>(
    std::stoull(role["allow"].get<std::string>()));
const bool canKick = hasFlag(allowed, PermissionFlags::KickMembers);
