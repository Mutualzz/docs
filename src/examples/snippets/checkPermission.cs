var allowed = (PermissionFlags)ulong.Parse((string)role["allow"]!);
var canKick = allowed.HasFlag(PermissionFlags.KickMembers);
