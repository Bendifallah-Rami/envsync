#!/usr/bin/env node
import { Command } from "commander";
import fs from "node:fs";
import chalk from "chalk";
import { parseEnvFile } from "./parser";
import { diffEnvFiles } from "./diff";

const program = new Command();

program
  .name("envsync")
  .description("Keep .env and .env.example in sync")
  .version("0.1.0");

program.command("check").action(() => {
  const env = parseEnvFile(fs.readFileSync(".env", "utf-8"));
  const example = parseEnvFile(fs.readFileSync(".env.example", "utf-8"));
  const result = diffEnvFiles(env, example);

  let hasIssues = false;

  if (result.missingInExample.length) {
    hasIssues = true;
    console.log(chalk.yellow("Missing in .env.example:"));
    result.missingInExample.forEach((k) => console.log(`  - ${k}`));
  }
  if (result.missingInEnv.length) {
    hasIssues = true;
    console.log(chalk.red("Missing in .env:"));
    result.missingInEnv.forEach((k) => console.log(`  - ${k}`));
  }
  if (result.emptyValues.length) {
    hasIssues = true;
    console.log(chalk.magenta("Empty values in .env:"));
    result.emptyValues.forEach((k) => console.log(`  - ${k}`));
  }
  if (!hasIssues) {
    console.log(chalk.green("✓ .env and .env.example are in sync"));
  }
});

program.parse();