import { readFile } from "node:fs/promises";
import { Routes } from "@mutualzz/api-types";
import { request } from "./api.ts";

const form = new FormData();
form.append(
  "avatar",
  new Blob([await readFile("avatar.png")], { type: "image/png" }),
  "avatar.png",
);

await request("PATCH", Routes.currentUser(), form);
