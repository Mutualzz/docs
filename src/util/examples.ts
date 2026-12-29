import type { z } from "zod";

const findDropped = (
  sent: unknown,
  accepted: unknown,
  place = "body",
): string | null => {
  if (typeof sent !== "object" || sent === null) return null;

  for (const [key, value] of Object.entries(sent)) {
    const keyPlace = `${place}.${key}`;
    if (typeof accepted !== "object" || accepted === null || !(key in accepted))
      return keyPlace;

    const dropped = findDropped(
      value,
      (accepted as Record<string, unknown>)[key],
      keyPlace,
    );
    if (dropped) return dropped;
  }

  return null;
};

export const checkExample = (
  title: string,
  schema: z.ZodType,
  body: unknown,
) => {
  const result = schema.safeParse(body);
  if (!result.success)
    throw new Error(`Example "${title}" isn't valid: ${result.error.message}`);

  const dropped = findDropped(body, result.data);
  if (dropped)
    throw new Error(`Example "${title}": the API ignores ${dropped}`);
};
