import { z } from "zod";

export type EnumObject = Record<string, string | number>;

export interface FieldRow {
  name: string;
  type: string;
  required: boolean;
  limits: string[];
  values: { value: string; name?: string }[];
}

type JSONSchema = z.core.JSONSchema.JSONSchema;

const NAMED_TYPES: Record<string, string> = {
  integer: "whole number",
  boolean: "true or false",
  array: "list",
};

const nameOf = (type: unknown) =>
  typeof type === "string" ? (NAMED_TYPES[type] ?? type) : "object";

const readChoice = (property: JSONSchema): JSONSchema => {
  const types: unknown = property.type;
  if (Array.isArray(types) && types.includes("boolean"))
    return { ...property, type: "boolean" };

  const choices = (property.anyOf as JSONSchema[] | undefined)?.filter(
    ({ type }) => type !== "null",
  );
  const choice =
    choices?.length === 1
      ? choices[0]
      : choices?.find(({ type }) => type === "boolean");
  return choice ? { ...property, ...choice } : property;
};

const readType = (property: JSONSchema) => {
  if (property.type !== "array") return nameOf(property.type);

  const { type } = property.items as JSONSchema;
  return `list of ${type === "integer" ? "whole number" : nameOf(type)}s`;
};

const describeRange = (minimum?: number, maximum?: number, unit = "") => {
  if (minimum === undefined && maximum === undefined) return [];
  if (minimum === undefined) return [`Up to ${maximum}${unit}`];
  if (maximum === undefined) return [`At least ${minimum}${unit}`];
  return [`${minimum}-${maximum}${unit}`];
};

const withoutSafeBound = (limit?: number) =>
  limit !== undefined && Math.abs(limit) === Number.MAX_SAFE_INTEGER
    ? undefined
    : limit;

const readLimits = (property: JSONSchema) => {
  const { default: fallback } = property;
  const hasDefault =
    fallback !== undefined &&
    !(Array.isArray(fallback) && fallback.length === 0);

  return [
    ...describeRange(property.minLength, property.maxLength, " characters"),
    ...describeRange(property.minItems, property.maxItems, " entries"),
    ...describeRange(
      withoutSafeBound(property.minimum),
      withoutSafeBound(property.maximum),
    ),
    ...(hasDefault ? [`Default: ${JSON.stringify(fallback)}`] : []),
  ];
};

const readValues = (property: JSONSchema, names?: EnumObject) => {
  const source =
    property.type === "array" ? (property.items as JSONSchema) : property;
  const values =
    source.const === undefined ? (source.enum ?? []) : [source.const];

  return values.map((value) => ({
    value: JSON.stringify(value),
    name: names?.[String(value)]?.toString(),
  }));
};

export const readFields = (
  schema: z.ZodType,
  names: Record<string, EnumObject> = {},
): FieldRow[] => {
  const { properties = {}, required = [] } = z.toJSONSchema(schema, {
    io: "input",
    unrepresentable: "any",
  });

  return Object.entries(properties)
    .map(([name, entry]) => {
      const property = readChoice(entry as JSONSchema);
      return {
        name,
        type: readType(property),
        required: required.includes(name),
        limits: readLimits(property),
        values: readValues(property, names[name]),
      };
    })
    .sort((first, second) => Number(second.required) - Number(first.required));
};

export const requireSameNames = (
  title: string,
  fields: FieldRow[],
  about: Record<string, string>,
) => {
  const missing = fields.filter(({ name }) => !about[name]);
  const unknown = Object.keys(about).filter(
    (name) => !fields.some((field) => field.name === name),
  );

  if (missing.length > 0)
    throw new Error(
      `${title}: describe ${missing.map(({ name }) => name).join(", ")}`,
    );
  if (unknown.length > 0)
    throw new Error(`${title}: no field called ${unknown.join(", ")}`);
};
