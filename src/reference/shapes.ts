import ts from "typescript";
import { constants, readDescription, types } from "./source";

export interface TypePart {
  text: string;
  type?: string;
}

export interface Field {
  name: string;
  optional: boolean;
  type: TypePart[];
  description: string[];
}

export interface Shape {
  tables: Field[][];
  oneOf: string[];
}

const nameOfReference = (node: ts.TypeNode) =>
  ts.isTypeReferenceNode(node) ? node.typeName.getText() : undefined;

const membersOfUnion = (node: ts.TypeNode): ts.TypeNode[] => {
  if (ts.isParenthesizedTypeNode(node)) return membersOfUnion(node.type);
  return ts.isUnionTypeNode(node) ? node.types.flatMap(membersOfUnion) : [node];
};

const readEnumMember = (enumName: string, member: string) => {
  const declaration = types.get(enumName);
  if (!declaration || !ts.isEnumDeclaration(declaration)) return undefined;
  return declaration.members
    .find(({ name }) => name.getText() === member)
    ?.initializer?.getText();
};

const defaultsOf = (node: ts.Node): Map<string, ts.TypeNode> => {
  const owner = ts.findAncestor(
    node,
    (parent) =>
      ts.isInterfaceDeclaration(parent) || ts.isTypeAliasDeclaration(parent),
  ) as ts.InterfaceDeclaration | ts.TypeAliasDeclaration | undefined;
  return new Map(
    (owner?.typeParameters ?? []).flatMap((parameter) =>
      parameter.default ? [[parameter.name.text, parameter.default]] : [],
    ),
  );
};

export const listNames = (name: string) => {
  const declaration = types.get(name);
  if (!declaration || !ts.isTypeAliasDeclaration(declaration)) return undefined;
  const constant = /^\(typeof ([A-Z_]+)\)\[number\]$/.exec(
    declaration.type.getText(),
  )?.[1];
  const list = constant && constants.get(constant);
  return list && ts.isArrayLiteralExpression(list)
    ? list.elements.map((element) => element.getText())
    : undefined;
};

const joinWith = (parts: TypePart[][], separator: string) =>
  parts.flatMap((part, index) =>
    index === 0 ? part : [{ text: separator }, ...part],
  );

const withoutRepeats = (parts: TypePart[][]) => {
  const seen = new Set<string>();
  return parts.filter((part) => {
    const text = part.map((entry) => entry.text).join("");
    if (seen.has(text)) return false;
    seen.add(text);
    return true;
  });
};

export const printType = (node: ts.TypeNode, spellOut = false): TypePart[] => {
  const print = (child: ts.TypeNode) => printType(child, spellOut);

  if (ts.isParenthesizedTypeNode(node)) return print(node.type);

  if (ts.isUnionTypeNode(node))
    return joinWith(withoutRepeats(membersOfUnion(node).map(print)), " | ");

  if (ts.isIntersectionTypeNode(node))
    return joinWith(node.types.map(print), " & ");

  if (ts.isArrayTypeNode(node)) {
    const element = print(node.elementType);
    return element.some(({ text }) => text === " | " || text === " & ")
      ? [{ text: "(" }, ...element, { text: ")[]" }]
      : [...element, { text: "[]" }];
  }

  if (ts.isTupleTypeNode(node))
    return [
      { text: "[" },
      ...joinWith(node.elements.map(print), ", "),
      { text: "]" },
    ];

  if (ts.isTypeLiteralNode(node)) {
    if (!spellOut) return [{ text: "object" }];
    const fields = node.members.filter(ts.isPropertySignature).map((member) => [
      {
        text: `${member.name.getText()}${member.questionToken ? "?" : ""}: `,
      },
      ...print(member.type!),
    ]);
    return [{ text: "{ " }, ...joinWith(fields, ", "), { text: " }" }];
  }

  if (ts.isTypeReferenceNode(node)) {
    const name = node.typeName.getText();
    const [enumName, member] = name.split(".");
    if (member) {
      const value = readEnumMember(enumName, member);
      return [{ text: name, type: enumName }, { text: ` (${value})` }];
    }

    const fallback = defaultsOf(node).get(name);
    if (fallback) return print(fallback);

    if (name === "Exclude" && node.typeArguments) {
      const [source, removed] = node.typeArguments;
      const declaration = types.get(source.getText());
      if (declaration && ts.isEnumDeclaration(declaration))
        return joinWith(
          declaration.members
            .filter(
              (entry) =>
                `${source.getText()}.${entry.name.getText()}` !==
                removed.getText(),
            )
            .map((entry) => [
              {
                text: `${source.getText()}.${entry.name.getText()}`,
                type: source.getText(),
              },
              { text: ` (${entry.initializer?.getText()})` },
            ]),
          " | ",
        );
    }

    return [
      { text: name, ...(types.has(name) && { type: name }) },
      ...(node.typeArguments
        ? [
            { text: "<" },
            ...joinWith(node.typeArguments.map(print), ", "),
            { text: ">" },
          ]
        : []),
    ];
  }

  if (ts.isIndexedAccessTypeNode(node))
    return [
      ...print(node.objectType),
      { text: `[${node.indexType.getText()}]` },
    ];

  return [{ text: node.getText().replace(/\s+/g, " ") }];
};

const literalsIn = (node: ts.TypeNode): ts.TypeLiteralNode[] => {
  if (ts.isParenthesizedTypeNode(node)) return literalsIn(node.type);
  if (ts.isArrayTypeNode(node)) return literalsIn(node.elementType);
  if (ts.isUnionTypeNode(node)) return node.types.flatMap(literalsIn);
  return ts.isTypeLiteralNode(node) ? [node] : [];
};

const mergeFields = (tables: Field[][]): Field[] => {
  const names = new Set(tables.flat().map(({ name }) => name));
  return [...names].map((name) => {
    const matches = tables.flatMap((table) =>
      table.filter((field) => field.name === name),
    );
    return {
      name,
      optional:
        matches.length < tables.length ||
        matches.some(({ optional }) => optional),
      type: joinWith(withoutRepeats(matches.map(({ type }) => type)), " | "),
      description:
        matches.find(({ description }) => description.length > 0)
          ?.description ?? [],
    };
  });
};

const readMembers = (members: ts.NodeArray<ts.TypeElement>): Field[] =>
  members.filter(ts.isPropertySignature).flatMap((member) => {
    const name = member.name.getText();
    const type = member.type!;
    const literals = literalsIn(type);
    return [
      {
        name,
        optional: member.questionToken !== undefined,
        type: printType(type),
        description: readDescription(member),
      },
      ...mergeFields(literals.map(({ members }) => readMembers(members))).map(
        (field) => ({ ...field, name: `${name}.${field.name}` }),
      ),
    ];
  });

const combine = (shapes: Shape[]): Shape => ({
  tables: shapes.reduce<Field[][]>(
    (combined, { tables }) =>
      tables.length === 0
        ? combined
        : combined.flatMap((fields) =>
            tables.map((table) => [
              ...fields,
              ...table.filter(
                ({ name }) => !fields.some((field) => field.name === name),
              ),
            ]),
          ),
    [[]],
  ),
  oneOf: shapes.flatMap(({ oneOf }) => oneOf),
});

const readPick = (node: ts.TypeReferenceNode): Shape => {
  const [source, keys] = node.typeArguments!;
  const names = membersOfUnion(keys).map((key) =>
    key.getText().replaceAll('"', ""),
  );
  const { tables } = readShape(source);
  return {
    tables: tables.map((fields) =>
      fields.filter(({ name }) => names.includes(name.split(".")[0])),
    ),
    oneOf: [],
  };
};

export const readShape = (node: ts.TypeNode): Shape => {
  if (ts.isParenthesizedTypeNode(node)) return readShape(node.type);
  if (ts.isTypeLiteralNode(node))
    return { tables: [readMembers(node.members)], oneOf: [] };
  if (ts.isIntersectionTypeNode(node))
    return combine(node.types.map(readShape));

  if (ts.isUnionTypeNode(node)) {
    const members = membersOfUnion(node);
    if (members.every(ts.isTypeLiteralNode))
      return {
        tables: members.map(({ members: fields }) => readMembers(fields)),
        oneOf: [],
      };
    const names = members.map(nameOfReference);
    return names.every((name) => name !== undefined && types.has(name))
      ? { tables: [], oneOf: names as string[] }
      : { tables: [], oneOf: [] };
  }

  const name = nameOfReference(node);
  if (name === "Pick") return readPick(node as ts.TypeReferenceNode);
  return name && types.has(name)
    ? readDeclaration(name)
    : { tables: [], oneOf: [] };
};

export const readDeclaration = (name: string): Shape => {
  const declaration = types.get(name);
  if (!declaration || ts.isEnumDeclaration(declaration))
    return { tables: [], oneOf: [] };
  if (ts.isTypeAliasDeclaration(declaration))
    return readShape(declaration.type);

  const parents = (declaration.heritageClauses ?? []).flatMap((clause) =>
    clause.types.map((parent) => readDeclaration(parent.expression.getText())),
  );
  return combine([
    { tables: [readMembers(declaration.members)], oneOf: [] },
    ...parents,
  ]);
};
