#!/usr/bin/env node
import { program } from "commander";
import { handleCreate } from "./create";
import { handleDev } from "./dev";
import { handleBuild } from "./build";
import { handlePreview } from "./preview";

program
  .name("mini-app")
  .description("CLI tool for Mini App development")
  .version("1.0.0");

program
  .command("create [app-name]")
  .description("Tạo mini app mới từ template")
  .action(handleCreate);

program
  .command("dev")
  .description("Chạy local dev server với live reload")
  .option("--host", "Expose server ra network để test trên mobile")
  .action(handleDev);

program
  .command("build")
  .description("Build mini app thành file tĩnh")
  .action(handleBuild);

program
  .command("preview")
  .description("Preview bản build trên local server")
  .action(handlePreview);

program.parse();
