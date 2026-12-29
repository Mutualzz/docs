export const customId =
  "Your own name for this component. You get it back when someone uses it.";

export const disabled = "Shown, but can't be used.";

export const emoji =
  "A normal or a custom emoji. See [Emojis](/components/buttons/#emojis).";

export const messageField = { customId, disabled };

export const modalField = {
  customId: "Your own name for this field. You get it back with the answer.",
  label: "Shown above the field.",
  description: "Shown below the label.",
  required: "Whether the field has to be filled in.",
};

export const menu = {
  type: "Which kind of menu this is.",
  placeholder: "Shown while nothing is picked.",
  minValues: "The fewest entries someone can pick.",
  maxValues: "The most entries someone can pick.",
};

export const option = {
  label: "What people see.",
  value: "What you get back. Has to be different for each option.",
  description: "A second line under the label.",
};

export const dates = {
  type: "Always the date picker type.",
  style: "Ask for a day and a time, or only for a day.",
  min: "The earliest date that can be picked.",
  max: "The latest date that can be picked.",
  value: "The date that is picked at first.",
};
