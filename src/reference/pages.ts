export interface RoutePage {
  slug: string;
  title: string;
  description: string;
  routes: Record<string, string>;
}

export interface ObjectPage {
  slug: string;
  title: string;
  description: string;
  names: RegExp;
}

export const routePages: RoutePage[] = [
  {
    slug: "routes/your-bot",
    title: "Your bot",
    description: "Read and change your bot's account and profile.",
    routes: {
      "GET /@me": "Get your bot's account",
      "PATCH /@me": "Change the name or avatar",
      "GET /@me/profile": "Get your bot's profile",
      "PUT /@me/profile": "Change the profile",
      "POST /@me/profile/assets": "Upload a picture",
    },
  },
  {
    slug: "routes/commands",
    title: "Commands",
    description: "Read and save the commands of your bot.",
    routes: {
      "GET /applications/{applicationId}/commands": "Get your commands",
      "PUT /applications/{applicationId}/commands": "Save your commands",
      "GET /applications/{applicationId}/spaces/{spaceId}/commands":
        "Get the commands of one space",
      "PUT /applications/{applicationId}/spaces/{spaceId}/commands":
        "Save the commands of one space",
    },
  },
  {
    slug: "routes/interactions",
    title: "Interactions",
    description: "Answer commands, buttons, menus and modals.",
    routes: {
      "POST /interactions/{token}/replies": "Reply",
      "PATCH /interactions/{token}/replies/{messageId}": "Edit a reply",
      "DELETE /interactions/{token}/replies/{messageId}": "Delete a reply",
      "PATCH /interactions/{token}/message": "Change the message",
      "POST /interactions/{token}/modal": "Open a modal",
      "POST /interactions/{token}/choices": "Suggest values",
    },
  },
  {
    slug: "routes/messages",
    title: "Messages",
    description: "Read, send, edit, delete and pin messages.",
    routes: {
      "GET /channels/{channelId}/messages": "Get messages",
      "POST /channels/{channelId}/messages": "Send a message",
      "PATCH /channels/{channelId}/messages/{messageId}": "Edit a message",
      "DELETE /channels/{channelId}/messages/{messageId}": "Delete a message",
      "GET /channels/{channelId}/messages/pins": "Get the pinned messages",
      "PUT /channels/{channelId}/messages/{messageId}/pin": "Pin a message",
      "DELETE /channels/{channelId}/messages/{messageId}/pin":
        "Unpin a message",
      "POST /channels/{channelId}/typing": "Show typing",
    },
  },
  {
    slug: "routes/reactions",
    title: "Reactions",
    description: "Add, read and remove reactions.",
    routes: {
      "GET /channels/{channelId}/messages/{messageId}/reactions":
        "Get the people who reacted",
      "PUT /channels/{channelId}/messages/{messageId}/reactions/@me":
        "Add a reaction",
      "DELETE /channels/{channelId}/messages/{messageId}/reactions/@me":
        "Remove your bot's reaction",
      "DELETE /channels/{channelId}/messages/{messageId}/reactions/{userId}":
        "Remove someone's reaction",
      "DELETE /channels/{channelId}/messages/{messageId}/reactions/emoji":
        "Remove all reactions with one emoji",
      "DELETE /channels/{channelId}/messages/{messageId}/reactions":
        "Remove all reactions",
    },
  },
  {
    slug: "routes/channels",
    title: "Channels and threads",
    description: "Read channels, and create and change threads.",
    routes: {
      "GET /channels/{channelId}": "Get a channel or thread",
      "GET /channels/{channelId}/threads": "Get threads",
      "POST /channels/{channelId}/threads": "Create a thread",
      "PATCH /channels/{channelId}/thread": "Change a thread",
      "GET /channels/{channelId}/thread-members": "Get the people in a thread",
      "PUT /channels/{channelId}/thread-members/{userId}":
        "Add someone to a thread",
      "DELETE /channels/{channelId}/thread-members/{userId}":
        "Remove someone from a thread",
      "GET /channels/{channelId}/forum": "Get the settings of a forum",
      "POST /channels/{channelId}/forum-posts": "Create a forum post",
    },
  },
  {
    slug: "routes/spaces",
    title: "Spaces",
    description: "Read the spaces your bot is in, and leave them.",
    routes: {
      "GET /spaces": "Get your bot's spaces",
      "GET /spaces/{spaceId}": "Get a space",
      "GET /spaces/{spaceId}/roles": "Get all roles",
      "GET /spaces/{spaceId}/roles/{roleId}": "Get a role",
      "DELETE /spaces/{spaceId}/members/@me": "Leave a space",
    },
  },
  {
    slug: "routes/members",
    title: "Members",
    description:
      "Read, kick, ban and time out members, and change their roles.",
    routes: {
      "GET /spaces/{spaceId}/members": "Get members",
      "GET /spaces/{spaceId}/members/{userId}": "Get a member",
      "PATCH /spaces/{spaceId}/members/{userId}/timeout": "Time someone out",
      "POST /spaces/{spaceId}/members/{userId}/kick": "Kick someone",
      "PUT /spaces/{spaceId}/members/{userId}/ban": "Ban someone",
      "DELETE /spaces/{spaceId}/members/{userId}/unban": "Remove a ban",
      "GET /spaces/{spaceId}/bans": "Get all bans",
      "GET /spaces/{spaceId}/bans/{userId}": "Get a ban",
      "PUT /spaces/{spaceId}/members/{userId}/roles/{roleId}": "Give a role",
      "DELETE /spaces/{spaceId}/members/{userId}/roles/{roleId}": "Take a role",
    },
  },
];

export const objectPages: ObjectPage[] = [
  {
    slug: "gateway",
    title: "Gateway",
    description: "The opcodes, close codes and events of the gateway.",
    names: /^Gateway/,
  },
  {
    slug: "objects/messages",
    title: "Messages",
    description: "Messages, with their embeds, files and reactions.",
    names:
      /^(APIMessage(Embed|Mention|Reaction|Thread|Interaction$|$)|MessageType|MentionType|EmbedType|APIAttachment|AttachmentNsfw|APICodedLink|InviteType|APIExpression|ExpressionType|APIAutoMod|AutoMod|APIHashtag)/,
  },
  {
    slug: "objects/interactions",
    title: "Interactions",
    description: "What your bot gets when someone uses it.",
    names:
      /Interaction|^AuthorizingIntegration|Autocomplete|^APIModalValue|(Text|Picked|Checkbox|CheckboxGroup|Emoji|File|APIMenu|APIMentionable)Values?$/,
  },
  {
    slug: "objects/commands",
    title: "Commands",
    description: "The commands you save, and their options.",
    names:
      /^(APIApplicationCommand|APIApplicationSubcommand|ApplicationCommand|ApplicationIntegration|Command|ContextCommand|LocalizableText)|CommandOption$/,
  },
  {
    slug: "objects/components",
    title: "Components",
    description: "Buttons, menus, pickers and the fields of a modal.",
    names: /Component|Button|Menu|Picker|Overflow|Modal|ChoiceOption/,
  },
  {
    slug: "objects/channels",
    title: "Channels and threads",
    description: "Channels, threads and forums.",
    names: /^(APIChannel|ChannelType|APIThread|APIForum|Forum)/,
  },
  {
    slug: "objects/spaces",
    title: "Spaces and members",
    description: "Spaces, their members, roles and bans.",
    names: /^(APISpace|APIRole|APIMemberRole|NotificationLevel)/,
  },
  {
    slug: "objects/users",
    title: "Users",
    description: "The accounts of people and bots.",
    names:
      /^(APIUser$|APIApplicationBot|APIDisplayName|DisplayName|APIBadge|APIEquipped|CosmeticKind)/,
  },
  {
    slug: "objects/profiles",
    title: "Profiles and themes",
    description: "The profile of a person, with its blocks and colors.",
    names:
      /^(APIUserProfile|APIProfile|Profile|APITheme|Theme|Typography|APITyping|TypingEmoji|ColorLike|Hex|RGB|HSL|HSV|.*Gradient)/,
  },
];

export const flagsPage = {
  slug: "permissions",
  title: "Permissions and flags",
  description: "The numbers of all permissions and flags.",
};

export const limitsPage = {
  slug: "limits",
  title: "Limits",
  description: "How much fits in a command, a message or a modal.",
};

const REFERENCE_ROOT = "/reference";

export const pageLink = (slug: string) => `${REFERENCE_ROOT}/${slug}/`;

export const isReference = (pathname: string) =>
  pathname === REFERENCE_ROOT || pathname.startsWith(`${REFERENCE_ROOT}/`);

const sidebarLink = ({ slug, title }: { slug: string; title: string }) => ({
  label: title,
  link: pageLink(slug),
});

const [gatewayPage, ...dataPages] = objectPages;

export const referenceSidebar = [
  {
    label: "Basics",
    items: [
      { label: "Overview", link: `${REFERENCE_ROOT}/` },
      ...[gatewayPage, flagsPage, limitsPage].map(sidebarLink),
    ],
  },
  { label: "Routes", items: routePages.map(sidebarLink) },
  { label: "Objects", items: dataPages.map(sidebarLink) },
];
