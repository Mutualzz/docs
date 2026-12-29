import { inflateSync } from "node:zlib";

const text = inflateSync(Buffer.from(data)).toString();
