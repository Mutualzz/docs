import {
  type APIButtonInteractionData,
  type APIAutocompleteInteraction,
  type APICommandInteraction,
  type APIDateInteractionData,
  type APIEmojiInteractionData,
  type APIMenuInteractionData,
  type APIMessageCommandInteractionData,
  type APIModalInteraction,
  type APIUserCommandInteractionData,
  ApplicationCommandOptionType,
  ApplicationCommandType,
  ApplicationIntegrationType,
  ComponentType,
  InteractionContextType,
  InteractionType,
} from "@mutualzz/types";

const messageId = "7123456789012340001";

const envelope = {
  id: "7123456789012340002",
  applicationId: "7123456789012340003",
  token: "the-interaction-token",
  spaceId: "7123456789012340004",
  channelId: "7123456789012340005",
  context: InteractionContextType.Space,
  authorizingIntegrationOwners: {
    [ApplicationIntegrationType.SpaceInstall]: "7123456789012340004",
  },
};

export const buttonUsed = {
  op: 0,
  t: "INTERACTION_CREATE",
  d: {
    ...envelope,
    type: InteractionType.Component,
    user: { id: "7123456789012340006", username: "robin" },
    component: {
      type: ComponentType.Button,
      customId: "event:join",
      messageId,
    } satisfies APIButtonInteractionData,
  },
};

export const optionsPicked: APIMenuInteractionData = {
  type: ComponentType.StringMenu,
  customId: "instruments",
  messageId,
  values: ["guitar", "bass"],
};

export const mentionablesPicked: APIMenuInteractionData = {
  type: ComponentType.MentionableMenu,
  customId: "access:who",
  messageId,
  values: ["7123456789012340006", "7123456789012340007"],
  userIds: ["7123456789012340006"],
  roleIds: ["7123456789012340007"],
};

export const datePicked: APIDateInteractionData = {
  type: ComponentType.DatePicker,
  customId: "reminder:day",
  messageId,
  value: "2027-03-14",
};

export const emojiPicked: APIEmojiInteractionData = {
  type: ComponentType.EmojiPicker,
  customId: "team:emoji",
  messageId,
  emoji: { name: "🦇" },
};

export const modalSubmitted: APIModalInteraction["modal"] = {
  customId: "application",
  values: [
    {
      customId: "about",
      type: ComponentType.TextInput,
      value: "I play bass and own a van.",
    },
    { customId: "level", type: ComponentType.RadioGroup, value: "experienced" },
    { customId: "demo", type: ComponentType.FileUpload, files: [] },
  ],
};

export const commandTyped: APIAutocompleteInteraction["command"] = {
  id: "7123456789012340009",
  name: "recipe",
  options: [
    {
      name: "dish",
      type: ApplicationCommandOptionType.String,
      value: "pan",
      focused: true,
    },
  ],
};

export const fileSent: APICommandInteraction["command"] = {
  id: "7123456789012340013",
  name: "upload",
  type: ApplicationCommandType.Slash,
  options: [
    {
      name: "picture",
      type: ApplicationCommandOptionType.File,
      value: "7123456789012340021",
      file: {
        id: "7123456789012340021",
        filename: "cat.png",
        size: 48213,
        contentType: "image/png",
        url: "https://cdn.mutualzz.com/attachments/7123456789012340020/7123456789012340021_cat.png",
        width: 800,
        height: 600,
        spoiler: false,
      },
    },
  ],
};

export const valuesPicked: APICommandInteraction["command"] = {
  id: "7123456789012340014",
  name: "team",
  type: ApplicationCommandType.Slash,
  options: [
    {
      name: "members",
      type: ApplicationCommandOptionType.User,
      values: ["7123456789012340006", "7123456789012340007"],
    },
  ],
};

export const subcommandUsed: APICommandInteraction["command"] = {
  id: "7123456789012340009",
  type: ApplicationCommandType.Slash,
  name: "cookbook",
  options: [
    {
      name: "find",
      type: ApplicationCommandOptionType.Subcommand,
      options: [
        {
          name: "dish",
          type: ApplicationCommandOptionType.String,
          value: "pancakes",
        },
      ],
    },
  ],
};

export const commandUsed: APICommandInteraction["command"] = {
  id: "7123456789012340008",
  type: ApplicationCommandType.Slash,
  name: "warn",
  options: [
    {
      name: "member",
      type: ApplicationCommandOptionType.User,
      value: "7123456789012340006",
    },
    {
      name: "reason",
      type: ApplicationCommandOptionType.String,
      value: "spam",
    },
  ],
};

export const userCommandUsed = {
  id: "7123456789012340010",
  type: ApplicationCommandType.User,
  name: "User Info",
  targetUser: { id: "7123456789012340006", username: "robin" },
} satisfies Omit<APIUserCommandInteractionData, "targetUser"> & {
  targetUser: Partial<APIUserCommandInteractionData["targetUser"]>;
};

export const messageCommandUsed = {
  id: "7123456789012340011",
  type: ApplicationCommandType.Message,
  name: "Quote Message",
  targetMessage: {
    id: messageId,
    channelId: envelope.channelId,
    authorId: "7123456789012340006",
    content: "See you all at the concert!",
  },
} satisfies Omit<APIMessageCommandInteractionData, "targetMessage"> & {
  targetMessage: Partial<APIMessageCommandInteractionData["targetMessage"]>;
};

export const dmCommandUsed = {
  op: 0,
  t: "INTERACTION_CREATE",
  d: {
    ...envelope,
    spaceId: null,
    context: InteractionContextType.PrivateChannel,
    authorizingIntegrationOwners: {
      [ApplicationIntegrationType.UserInstall]: "7123456789012340006",
    },
    type: InteractionType.Command,
    user: { id: "7123456789012340006", username: "robin" },
    command: {
      id: "7123456789012340015",
      type: ApplicationCommandType.Slash,
      name: "remind",
      options: [],
    } satisfies APICommandInteraction["command"],
  },
};
