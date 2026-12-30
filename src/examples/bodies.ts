import {
  ApplicationCommandOptionType,
  ApplicationCommandType,
  ApplicationIntegrationType,
  ButtonStyle,
  ChannelType,
  ComponentType,
  DatePickerStyle,
  ModalFieldStyle,
  OverflowItemStyle,
} from "@mutualzz/types";

export const buttons = {
  content: "Do you want to join the event?",
  components: [
    [
      {
        type: ComponentType.Button,
        style: ButtonStyle.Success,
        label: "Join",
        customId: "event:join",
      },
      {
        type: ComponentType.Button,
        style: ButtonStyle.Secondary,
        label: "Not this time",
        customId: "event:skip",
      },
      {
        type: ComponentType.Button,
        style: ButtonStyle.Link,
        label: "Website",
        url: "https://mutualzz.com",
      },
    ],
  ],
};

export const emojiButtons = {
  content: "How was it?",
  components: [
    [
      {
        type: ComponentType.Button,
        style: ButtonStyle.Primary,
        emoji: { name: "🎉" },
        customId: "rate:good",
      },
      {
        type: ComponentType.Button,
        style: ButtonStyle.Secondary,
        label: "Custom",
        emoji: { id: "7123456789012345678" },
        customId: "rate:custom",
      },
    ],
  ],
};

export const overflowMenu = {
  content: "Report #12",
  components: [
    [
      {
        type: ComponentType.OverflowMenu,
        groups: [
          {
            label: "Moderation",
            items: [
              {
                label: "Warn",
                description: "Sends them a warning",
                customId: "report:warn",
              },
              {
                style: OverflowItemStyle.Danger,
                label: "Ban",
                customId: "report:ban",
              },
            ],
          },
          {
            items: [
              {
                style: OverflowItemStyle.Link,
                label: "Guidelines",
                url: "https://mutualzz.com/guidelines",
              },
            ],
          },
        ],
      },
    ],
  ],
};

export const stringMenu = {
  content: "What do you play?",
  components: [
    [
      {
        type: ComponentType.StringMenu,
        customId: "instruments",
        placeholder: "Pick up to 2",
        maxValues: 2,
        options: [
          { label: "Guitar", value: "guitar", emoji: { name: "🎸" } },
          { label: "Drums", value: "drums", description: "The loud ones" },
          { label: "Bass", value: "bass" },
        ],
      },
    ],
  ],
};

export const pickerMenus = {
  content: "Who gets access, and where?",
  components: [
    [
      {
        type: ComponentType.MentionableMenu,
        customId: "access:who",
        placeholder: "Pick members and roles",
        maxValues: 5,
      },
    ],
    [
      {
        type: ComponentType.ChannelMenu,
        customId: "access:where",
        placeholder: "Pick a voice channel",
        channelTypes: [ChannelType.Voice],
      },
    ],
  ],
};

export const datePicker = {
  content: "When should I remind you?",
  components: [
    [
      {
        type: ComponentType.DatePicker,
        style: DatePickerStyle.Date,
        customId: "reminder:day",
        min: "2027-01-01",
        max: "2027-12-31",
      },
    ],
  ],
};

export const emojiPicker = {
  content: "Pick an emoji for your team",
  components: [
    [
      {
        type: ComponentType.EmojiPicker,
        customId: "team:emoji",
        placeholder: "Pick an emoji",
      },
    ],
  ],
};

export const modal = {
  customId: "application",
  title: "Join the band",
  fields: [
    {
      type: ComponentType.TextInput,
      customId: "about",
      label: "About you",
      style: ModalFieldStyle.Paragraph,
      minLength: 10,
      maxLength: 500,
    },
    {
      type: ComponentType.RadioGroup,
      customId: "level",
      label: "How long have you been playing?",
      options: [
        { label: "Less than a year", value: "new" },
        { label: "Longer", value: "experienced" },
      ],
    },
    {
      type: ComponentType.FileUpload,
      customId: "demo",
      label: "A recording",
      required: false,
      fileTypes: ["audio", ".pdf"],
    },
  ],
};

export const reply = { content: "You're in!" };

export const ephemeralReply = { content: "Only you can see this", flags: "1" };

export const messageUpdate = { content: "You joined!", components: [] };

export const deferred = { deferred: true };

export const commands = [
  {
    name: "roll",
    description: "Roll a die",
    options: [
      {
        type: ApplicationCommandOptionType.Integer,
        name: "sides",
        description: "How many sides, 6 by default",
        minValue: 2,
        maxValue: 100,
      },
    ],
  },
  {
    name: "warn",
    description: "Warn a member",
    defaultPermissions: "2048",
    options: [
      {
        type: ApplicationCommandOptionType.User,
        name: "member",
        description: "Who to warn",
        required: true,
      },
      {
        type: ApplicationCommandOptionType.String,
        name: "reason",
        description: "Why you warn them",
        choices: [
          { name: "Spam", value: "spam" },
          { name: "Being rude", value: "rude" },
        ],
      },
    ],
  },
];

export const autocompleteChoices = {
  choices: [
    { name: "Pancakes", value: "recipe-12", description: "20 minutes" },
    { name: "Pan Pizza", value: "recipe-48", emoji: { name: "🍕" } },
  ],
};

export const subcommands = [
  {
    name: "cookbook",
    description: "Find and save recipes",
    options: [
      {
        type: ApplicationCommandOptionType.Subcommand,
        name: "find",
        description: "Look up a recipe",
        options: [
          {
            type: ApplicationCommandOptionType.String,
            name: "dish",
            description: "Which dish",
            required: true,
          },
        ],
      },
      {
        type: ApplicationCommandOptionType.SubcommandGroup,
        name: "favorites",
        description: "The recipes you saved",
        options: [
          {
            type: ApplicationCommandOptionType.Subcommand,
            name: "clear",
            description: "Remove all saved recipes",
          },
        ],
      },
    ],
  },
];

export const menuCommands = [
  { name: "roll", description: "Roll a die" },
  { type: ApplicationCommandType.User, name: "User Info" },
  { type: ApplicationCommandType.Message, name: "Quote Message" },
];

export const commandLink = {
  content: "New here? Use </roll:7123456789012340012> to roll a die.",
};

export const translatedCommands = [
  {
    name: "roll",
    nameLocalizations: { de: "würfeln", fr: "lancer" },
    description: "Roll a die",
    descriptionLocalizations: { de: "Würfelt", fr: "Lance un dé" },
    options: [
      {
        type: ApplicationCommandOptionType.Integer,
        name: "sides",
        nameLocalizations: { de: "seiten", fr: "faces" },
        description: "How many sides, 6 by default",
      },
    ],
  },
];

export const limitedCommands = [
  {
    name: "clear",
    description: "Delete the last 100 messages",
    defaultPermissions: "1048576",
    confirm: true,
  },
  {
    name: "daily",
    description: "Get your daily coins",
    cooldown: 86400,
  },
];

export const userInstallCommands = [
  {
    name: "remind",
    description: "Get a reminder",
    integrationTypes: [ApplicationIntegrationType.UserInstall],
  },
  {
    name: "clear",
    description: "Delete the last 100 messages",
    defaultPermissions: "1048576",
    integrationTypes: [ApplicationIntegrationType.SpaceInstall],
  },
];
