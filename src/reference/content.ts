import ts from "typescript";
import { findGuide, type GuideLink } from "./guides";
import { objectPages, pageLink, routePages } from "./pages";
import {
  listNames,
  printType,
  readDeclaration,
  readShape,
  type Shape,
  type TypePart,
} from "./shapes";
import {
  constants,
  readConstant,
  readDescription,
  readEntries,
  readNumber,
  readType,
  types,
} from "./source";

export interface Route {
  id: string;
  title: string;
  method: string;
  path: string;
  notes: string[];
  guide?: GuideLink;
  query?: Shape;
  body?: Shape;
  bodyType?: TypePart[];
  result?: TypePart[];
}

export interface ObjectEntry {
  id: string;
  name: string;
  shape: Shape;
  type?: TypePart[];
  values?: { name: string; value: string }[];
  list?: string[];
}

export interface GatewayEvent {
  id: string;
  name: string;
  description: string[];
  type?: TypePart[];
  shape: Shape;
}

const idOf = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9_ ]/g, "")
    .replaceAll(" ", "-");

const isEmpty = ({ tables, oneOf }: Shape) =>
  tables.every((table) => table.length === 0) && oneOf.length === 0;

const readTypeNode = (name: string) => {
  const declaration = readType(name);
  if (!ts.isTypeAliasDeclaration(declaration))
    throw new Error(`${name} is not a type alias`);
  return declaration.type;
};

const restTypes = new Map<
  string,
  Partial<Record<"JSONBody" | "Query" | "Result", string>>
>();

for (const [name, declaration] of types) {
  const kind = /^REST.+(JSONBody|Query|Result)$/.exec(name)?.[1] as
    | "JSONBody"
    | "Query"
    | "Result"
    | undefined;
  if (!kind) continue;
  const route = readDescription(declaration)[0].replaceAll("`", "");
  restTypes.set(route, { ...restTypes.get(route), [kind]: name });
}

const readRoute = (route: string, title: string): Route => {
  const names = restTypes.get(route);
  if (!names) throw new Error(`@mutualzz/api-types has no route ${route}`);

  const [method, path] = route.split(" ");
  const bodyShape = names.JSONBody
    ? readDeclaration(names.JSONBody)
    : undefined;
  const result = names.Result && readTypeNode(names.Result);

  return {
    id: idOf(title),
    title,
    method,
    path,
    notes: names.JSONBody
      ? readDescription(readType(names.JSONBody)).slice(1)
      : [],
    guide: findGuide(method, path),
    query: names.Query ? readDeclaration(names.Query) : undefined,
    body: bodyShape,
    bodyType:
      names.JSONBody && bodyShape && isEmpty(bodyShape)
        ? printType(readTypeNode(names.JSONBody), true)
        : undefined,
    result:
      result && result.kind !== ts.SyntaxKind.UndefinedKeyword
        ? printType(result, true)
        : undefined,
  };
};

export const routesBySlug = new Map(
  routePages.map(({ slug, routes }) => [
    slug,
    Object.entries(routes).map(([route, title]) => readRoute(route, title)),
  ]),
);

const listed = new Set(routePages.flatMap(({ routes }) => Object.keys(routes)));
const unlisted = [...restTypes.keys()].filter((route) => !listed.has(route));
if (unlisted.length > 0)
  throw new Error(
    `Add these routes to src/reference/pages.ts: ${unlisted.join(", ")}`,
  );

const eventData = new Map(
  (readType("GatewayDispatchDataMap") as ts.InterfaceDeclaration).members
    .filter(ts.isPropertySignature)
    .map((member) => [member.name.getText(), member.type!]),
);

export const events: GatewayEvent[] = readEntries("GatewayDispatchEvents").map(
  ({ value, description }) => {
    const name = (value as ts.StringLiteral).text;
    const data = eventData.get(name);
    if (!data) throw new Error(`GatewayDispatchDataMap has no ${name}`);

    const item = ts.isArrayTypeNode(data) ? data.elementType : data;
    const isNamed = ts.isTypeReferenceNode(item) && types.has(item.getText());
    return {
      id: name.toLowerCase(),
      name,
      description,
      type:
        data.kind === ts.SyntaxKind.UnknownKeyword
          ? undefined
          : isNamed
            ? printType(data)
            : [{ text: item === data ? "object" : "object[]" }],
      shape: isNamed ? { tables: [], oneOf: [] } : readShape(item),
    };
  },
);

const readOpcodeData = (name: string) => {
  const found = new Map<string, TypePart[] | undefined>();
  const visit = (node: ts.TypeNode) => {
    if (ts.isUnionTypeNode(node)) return node.types.forEach(visit);
    const opcode = /GatewayOpcodes\.(\w+)/.exec(node.getText())?.[1];
    if (opcode) return found.set(opcode, undefined);
    if (!ts.isTypeReferenceNode(node)) return;
    if (!node.typeArguments) return visit(readTypeNode(node.getText()));
    const [key, data] = node.typeArguments;
    found.set(key.getText().replaceAll('"', ""), printType(data));
  };
  if (name === "GatewayReceivePayload") found.set("Dispatch", undefined);
  readTypeNode(name).forEachChild((node) => {
    if (node.getText() !== "GatewayDispatchPayload") visit(node as ts.TypeNode);
  });
  return found;
};

const sent = readOpcodeData("GatewaySendPayload");
const received = readOpcodeData("GatewayReceivePayload");

export const opcodes = readEntries("GatewayOpcodes").map(({ name, value }) => {
  if (!sent.has(name) && !received.has(name))
    throw new Error(`The opcode ${name} is missing in src/gateway.ts`);
  return {
    name,
    value: value.getText(),
    direction: sent.has(name) ? "Sent" : "Received",
    data: sent.get(name) ?? received.get(name),
  };
});

export const closeCodes = readEntries("GatewayCloseCodes").map(
  ({ name, value }) => ({ name, value: value.getText() }),
);

const readFlags = (name: string) =>
  readEntries(name).map((entry) => ({
    name: entry.name,
    description: entry.description,
    value: readNumber(entry.value).toString(),
  }));

export const flags = [
  { title: "Permissions", rows: readFlags("PermissionFlags") },
  { title: "Message flags", rows: readFlags("MessageFlags") },
  { title: "Bot flags", rows: readFlags("ApplicationBotFlags") },
].map((group) => ({ ...group, id: idOf(group.title) }));

export const limits = [...constants]
  .filter(([name]) => name.startsWith("MAX_"))
  .map(([name, value]) => ({ name, value: readNumber(value).toString() }));

export const readText = (name: string) => {
  const constant = readConstant(name);
  if (!ts.isStringLiteral(constant)) throw new Error(`${name} is not a text`);
  return constant.text;
};

const readEntry = (name: string): ObjectEntry => {
  const declaration = readType(name);
  const shape = readDeclaration(name);
  const list = listNames(name);
  return {
    id: name.toLowerCase(),
    name,
    shape,
    list,
    values: ts.isEnumDeclaration(declaration)
      ? declaration.members.map((member) => ({
          name: member.name.getText(),
          value: member.initializer!.getText(),
        }))
      : undefined,
    type:
      !list && isEmpty(shape) && ts.isTypeAliasDeclaration(declaration)
        ? printType(declaration.type, true)
        : undefined,
  };
};

const namesInShape = ({ tables, oneOf }: Shape) => [
  ...oneOf,
  ...tables.flat().flatMap(({ type }) => namesInType(type)),
];

const namesInType = (parts: TypePart[] = []) =>
  parts.flatMap(({ type }) => type ?? []);

const ID_TYPE = "Snowflake";
const entries = new Map<string, ObjectEntry>();
const waiting = [
  ...[...routesBySlug.values()]
    .flat()
    .flatMap(({ query, body, bodyType, result }) => [
      ...(query ? namesInShape(query) : []),
      ...(body ? namesInShape(body) : []),
      ...namesInType(bodyType),
      ...namesInType(result),
    ]),
  ...events.flatMap(({ type, shape }) => [
    ...namesInType(type),
    ...namesInShape(shape),
  ]),
  ...opcodes.flatMap(({ data }) => namesInType(data)),
];

while (waiting.length > 0) {
  const name = waiting.pop()!;
  if (name === ID_TYPE || entries.has(name)) continue;
  const entry = readEntry(name);
  entries.set(name, entry);
  waiting.push(...namesInShape(entry.shape), ...namesInType(entry.type));
}

const pageOfType = new Map(
  [...entries.keys()].map((name) => [
    name,
    objectPages.find(({ names }) => names.test(name))?.slug,
  ]),
);

const homeless = [...pageOfType].filter(([, slug]) => !slug);
if (homeless.length > 0)
  throw new Error(
    `No page in src/reference/pages.ts takes ${homeless.map(([name]) => name).join(", ")}`,
  );

const plainName = (name: string) => name.replace(/^API/, "");

export const entriesBySlug = new Map(
  objectPages.map(({ slug }) => [
    slug,
    [...entries.values()]
      .filter(({ name }) => pageOfType.get(name) === slug)
      .sort((first, second) =>
        plainName(first.name).localeCompare(plainName(second.name), "en"),
      ),
  ]),
);

export const linkToType = (name: string) =>
  name === ID_TYPE
    ? "/reference/#ids"
    : `${pageLink(pageOfType.get(name)!)}#${name.toLowerCase()}`;
