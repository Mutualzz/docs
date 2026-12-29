import ts from "typescript";
import handwrittenGateway from "../../../../packages/api-types/src/gateway.ts?raw";
import generatedGateway from "../../../../packages/api-types/src/generated/gateway.ts?raw";
import payloads from "../../../../packages/api-types/src/generated/payloads.ts?raw";
import permissions from "../../../../packages/api-types/src/generated/permissions.ts?raw";
import rest from "../../../../packages/api-types/src/generated/rest.ts?raw";

export type TypeDeclaration =
  | ts.InterfaceDeclaration
  | ts.TypeAliasDeclaration
  | ts.EnumDeclaration;

export const types = new Map<string, TypeDeclaration>();
export const constants = new Map<string, ts.Expression>();

const withoutConst = (expression: ts.Expression) =>
  ts.isAsExpression(expression) ? expression.expression : expression;

for (const [file, source] of Object.entries({
  handwrittenGateway,
  generatedGateway,
  payloads,
  permissions,
  rest,
}))
  for (const statement of ts.createSourceFile(
    `${file}.ts`,
    source,
    ts.ScriptTarget.Latest,
    true,
  ).statements) {
    if (
      ts.isInterfaceDeclaration(statement) ||
      ts.isTypeAliasDeclaration(statement) ||
      ts.isEnumDeclaration(statement)
    )
      types.set(statement.name.text, statement);
    else if (ts.isVariableStatement(statement))
      for (const { name, initializer } of statement.declarationList
        .declarations)
        if (initializer)
          constants.set(name.getText(), withoutConst(initializer));
  }

export const readConstant = (name: string) => {
  const constant = constants.get(name);
  if (!constant) throw new Error(`@mutualzz/api-types has no ${name}`);
  return constant;
};

export const readType = (name: string) => {
  const declaration = types.get(name);
  if (!declaration) throw new Error(`@mutualzz/api-types has no ${name}`);
  return declaration;
};

const siteLinks = (text: string) =>
  text.replaceAll("](https://docs.mutualzz.com/", "](/");

export const readDescription = (node: ts.Node) => {
  const paragraphs = ts
    .getJSDocCommentsAndTags(node)
    .filter(ts.isJSDoc)
    .flatMap(({ comment }) => ts.getTextOfJSDocComment(comment) ?? [])
    .flatMap((comment) => comment.split(/\n{2,}/));
  const defaultValue = ts
    .getJSDocTags(node)
    .find(({ tagName }) => tagName.text === "defaultValue");

  return [
    ...paragraphs.map(siteLinks),
    ...(defaultValue
      ? [`Default: \`${ts.getTextOfJSDocComment(defaultValue.comment)}\``]
      : []),
  ];
};

export const readNumber = (expression: ts.Expression): bigint => {
  if (ts.isBigIntLiteral(expression))
    return BigInt(expression.text.replace(/n$/, ""));
  if (ts.isNumericLiteral(expression)) return BigInt(expression.text);
  if (ts.isBinaryExpression(expression)) {
    const left = readNumber(expression.left);
    const right = readNumber(expression.right);
    if (expression.operatorToken.kind === ts.SyntaxKind.AsteriskToken)
      return left * right;
    if (expression.operatorToken.kind === ts.SyntaxKind.LessThanLessThanToken)
      return left << right;
  }
  throw new Error(`Can't read the number ${expression.getText()}`);
};

export const readEntries = (name: string) => {
  const constant = readConstant(name);
  if (!ts.isObjectLiteralExpression(constant))
    throw new Error(`${name} is not an object`);
  return constant.properties
    .filter(ts.isPropertyAssignment)
    .map((property) => ({
      name: property.name.getText(),
      value: property.initializer,
      description: readDescription(property),
    }));
};
