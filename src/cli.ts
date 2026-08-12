#!/usr/bin/env node
import { Command } from "commander";

const program = new Command();

program
  .name("envsync")
  .description("Keep .env and .env.example in sync")
  .version("0.1.0");

program
  .command("check")
  .description("Check for drift between .env and .env.example")
  .action(() => {
    console.log("check command running (not implemented yet)");
  });

program.parse();