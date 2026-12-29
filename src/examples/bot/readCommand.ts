import type {
  APIInteractionOptions,
  InteractionOptionValue,
} from "@mutualzz/api-types";

interface UsedCommand {
  name: string;
  options: APIInteractionOptions;
}

interface ReadCommand {
  name: string;
  options: Record<string, InteractionOptionValue | InteractionOptionValue[]>;
}

export const readCommand = ({ name, options }: UsedCommand): ReadCommand => {
  const values: ReadCommand["options"] = {};

  for (const option of options) {
    if ("options" in option) {
      const inner = readCommand(option);
      return { ...inner, name: `${name} ${inner.name}` };
    }
    values[option.name] = "values" in option ? option.values : option.value;
  }

  return { name, options: values };
};
