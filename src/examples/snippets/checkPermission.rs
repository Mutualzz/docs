let allowed: PermissionFlags = serde_json::from_value(role["allow"].clone())?;
let can_kick = allowed.contains(PermissionFlags::KICK_MEMBERS);
