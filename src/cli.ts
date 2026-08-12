#!/usr/bin/env node
import { Command } from "commander";
import fs from "node:fs";
import chalk from "chalk";
import { parseEnvFile } from "./parser";
import { diffEnvFiles, DiffResult } from "./diff";
import { findEnvPairs } from "./discover";

const program = new Command();

program
  .name("envsync")
  .description("Keep .env and .env.example in sync")
  .version("0.1.0");

program
  .command("check")
  .description("Check for drift between .env and .env.example")
  .option("--ci", "exit with code 1 on any mismatch")
  .option("--json", "output as JSON")
  .action(async (opts) => {
    const pairs = await findEnvPairs();

    if (pairs.length === 0) {
      console.log(chalk.red("No .env / .env.example pairs found"));
      process.exit(1);
    }

    let anyIssues = false;
    const allResults: { dir: string; result: DiffResult }[] = [];

    for (const pair of pairs) {
      const env = parseEnvFile(fs.readFileSync(pair.envPath!, "utf-8"));
      const example = parseEnvFile(fs.readFileSync(pair.examplePath!, "utf-8"));
      const result = diffEnvFiles(env, example);

      const hasIssues =
        result.missingInExample.length > 0 ||
        result.missingInEnv.length > 0 ||
        result.emptyValues.length > 0;

      if (hasIssues) anyIssues = true;
      allResults.push({ dir: pair.dir, result });

      if (opts.json) continue; // skip pretty-printing, we'll dump JSON at the end

      console.log(chalk.bold(`\n📁 ${pair.dir}`));

      if (result.missingInExample.length) {
        console.log(chalk.yellow("Missing in .env.example:"));
        result.missingInExample.forEach((k) => console.log(`  - ${k}`));
      }
      if (result.missingInEnv.length) {
        console.log(chalk.red("Missing in .env:"));
        result.missingInEnv.forEach((k) => console.log(`  - ${k}`));
      }
      if (result.emptyValues.length) {
        console.log(chalk.magenta("Empty values in .env:"));
        result.emptyValues.forEach((k) => console.log(`  - ${k}`));
      }
      if (!hasIssues) {
        console.log(chalk.green("✓ in sync"));
      }
    }

    if (opts.json) {
      console.log(JSON.stringify(allResults, null, 2));
    }

    if (opts.ci && anyIssues) {
      process.exit(1);
    }
  });

program.parse();