import { stripTypeScriptTypes } from "node:module";
import { format } from "prettier";

const sources = import.meta.glob<string>("../examples/bot/**/*.ts", {
  query: "?raw",
  import: "default",
  eager: true,
});

const toJavaScript = async (source: string) => {
  const code = await format(
    stripTypeScriptTypes(source).replace(/(from "\.[^"]+)\.ts"/g, '$1.js"'),
    { parser: "babel" },
  );
  return code.replace(/;\n\n(?=import )/g, ";\n");
};

export const readBotCode = async (file: string) => {
  const source = sources[`../examples/bot/${file}.ts`];
  if (!source) throw new Error(`No example called ${file}.ts`);

  return {
    title: `src/${file.replace(/\.\w+$/, "")}`,
    typescript: source,
    javascript: await toJavaScript(source),
  };
};
