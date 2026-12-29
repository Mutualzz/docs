import { stripTypeScriptTypes } from "node:module";
import { format } from "prettier";

const sources = import.meta.glob<string>(
  "../examples/{bot,csharp,cpp,rust,snippets,rpc}/**/*.{ts,js,cs,hpp,cpp,rs}",
  { query: "?raw", import: "default", eager: true },
);

const read = (...files: string[]) => {
  const file = files.find((name) => sources[`../examples/${name}`]);
  if (!file) throw new Error(`No example called ${files.join(" or ")}`);
  return sources[`../examples/${file}`];
};

const toJavaScript = async (source: string) => {
  const code = await format(
    stripTypeScriptTypes(source).replace(/(from "\.[^"]+)\.ts"/g, '$1.js"'),
    { parser: "babel" },
  );
  return code.replace(/;\n\n(?=import )/g, ";\n");
};

const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1);

const csharpTitles: Record<string, string> = {
  index: "Program",
  command: "ICommand",
  "commands/index": "Commands/CommandList",
};

const cppTitles: Record<string, string> = {
  index: "main.cpp",
  "commands/index": "commands/list.hpp",
};

const rustTitles: Record<string, string> = {
  index: "main",
  "commands/index": "commands/mod",
};

const toCsharpTitle = (name: string) =>
  csharpTitles[name] ?? name.split("/").map(capitalize).join("/");

const toRustTitle = (name: string) =>
  rustTitles[name] ??
  name.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);

export const readBotCode = async (file: string) => {
  const name = file.replace(/\.\w+$/, "");
  const typescript = read(`bot/${file}.ts`);

  return {
    typescript: { title: `src/${name}.ts`, code: typescript },
    javascript: {
      title: `src/${name}.js`,
      code: await toJavaScript(typescript),
    },
    csharp: {
      title: `${toCsharpTitle(name)}.cs`,
      code: read(`csharp/${file}.cs`),
    },
    cpp: {
      title: `src/${cppTitles[name] ?? `${name}.hpp`}`,
      code: read(`cpp/${file}.hpp`, `cpp/${file}.cpp`),
    },
    rust: {
      title: `src/${toRustTitle(name)}.rs`,
      code: read(`rust/${file}.rs`),
    },
  };
};

export const readSnippet = (name: string) => ({
  javascript: read(`snippets/${name}.js`),
  csharp: read(`snippets/${name}.cs`),
  cpp: read(`snippets/${name}.cpp`),
  rust: read(`snippets/${name}.rs`),
});

export const readRpcCode = async (name: string) => {
  const typescript = read(`rpc/${name}.ts`);

  return {
    typescript,
    javascript: await toJavaScript(typescript),
    csharp: read(`rpc/${name}.cs`),
    cpp: read(`rpc/${name}.cpp`),
  };
};
