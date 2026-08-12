#!/usr/bin/env node
import { Command } from "commander";
import fs from "node:fs";
import chalk from "chalk";
import inquirer from "inquirer";
import { parseEnvFile } from "./parser";
import { diffEnvFiles, DiffResult } from "./diff";
import { findEnvPairs } from "./discover";
import { generateExampleFromEnv } from "./sync";
import { loadConfig } from "./config";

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
  .option("-q, --quiet", "suppress success output")
  .option("-v, --verbose", "print every key, including matches")
  .action(async (opts) => {
    const config = loadConfig();
    const pairs = await findEnvPairs(config.exampleFileName);

    if (pairs.length === 0) {
      console.log(chalk.red("No .env / " + config.exampleFileName + " pairs found"));
      process.exit(1);
    }

    let anyIssues = false;
    const allResults: { dir: string; result: DiffResult }[] = [];

    for (const pair of pairs) {
      let env, example;

      try {
        env = parseEnvFile(fs.readFileSync(pair.envPath!, "utf-8"));
        example = parseEnvFile(fs.readFileSync(pair.examplePath!, "utf-8"));
      } catch (err) {
        console.log(chalk.red(`Could not read files in ${pair.dir}`));
        continue;
      }

      const result = diffEnvFiles(env, example, config.ignore);

      const hasIssues =
        result.missingInExample.length > 0 ||
        result.missingInEnv.length > 0 ||
        result.emptyValues.length > 0;

      if (hasIssues) anyIssues = true;
      allResults.push({ dir: pair.dir, result });

      if (opts.json) continue;

      console.log(chalk.bold(`\n📁 ${pair.dir}`));

      if (result.missingInExample.length) {
        console.log(chalk.yellow(`Missing in ${config.exampleFileName}:`));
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
      if (opts.verbose && !hasIssues) {
        env.forEach((e) => console.log(chalk.gray(`  ✓ ${e.key}`)));
      }
      if (!hasIssues && !opts.quiet) {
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

program
  .command("sync")
  .description("Regenerate .env.example from .env")
  .option("-y, --yes", "skip confirmation prompt")
  .action(async (opts) => {
    const config = loadConfig();

    if (!fs.existsSync(".env")) {
      console.log(chalk.red("No .env file found in this directory"));
      process.exit(1);
    }

    const envContent = fs.readFileSync(".env", "utf-8");
    const newExample = generateExampleFromEnv(envContent);

    console.log(chalk.cyan("Preview of new " + config.exampleFileName + ":\n"));
    console.log(newExample);

    let confirmed = opts.yes;

    if (!confirmed) {
      const answer = await inquirer.prompt([
        {
          type: "confirm",
          name: "confirm",
          message: `Overwrite ${config.exampleFileName} with this?`,
          default: false,
        },
      ]);
      confirmed = answer.confirm;
    }

    if (confirmed) {
      fs.writeFileSync(config.exampleFileName, newExample);
      console.log(chalk.green(`\n✓ ${config.exampleFileName} updated`));
    } else {
      console.log(chalk.gray("\nCancelled — no changes made"));
    }
  });

program.parse();