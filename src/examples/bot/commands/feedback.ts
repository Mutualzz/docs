import {
  ComponentType,
  MessageFlags,
  ModalFieldStyle,
} from "@mutualzz/api-types";
import type { Command } from "../command.ts";
import { openModal, reply } from "../interactions.ts";

export const feedback: Command = {
  data: { name: "feedback", description: "Tell us what you think" },
  run: (interaction) =>
    openModal(interaction, {
      customId: "feedback:send",
      title: "Feedback",
      fields: [
        {
          type: ComponentType.TextInput,
          style: ModalFieldStyle.Paragraph,
          customId: "text",
          label: "What should we change?",
          maxLength: 1000,
        },
      ],
    }),
  modal: async (interaction) => {
    const field = interaction.modal.values.find(
      ({ customId }) => customId === "text",
    );
    if (field?.type !== ComponentType.TextInput) return;

    console.log(`${interaction.user.username}: ${field.value}`);
    await reply(interaction, {
      content: "Thanks, we got it.",
      flags: MessageFlags.Ephemeral.toString(),
    });
  },
};
