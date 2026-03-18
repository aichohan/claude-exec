#!/usr/bin/env node

import { Command } from "commander";
import { detectSystem } from "./system";
import { buildPrompt, Mode } from "./prompt";
import { executeWithClaude } from "./execute";

const pkg = require("../package.json");

const program = new Command();

program
  .name("claude-exec")
  .description(
    "Turn natural language into real system commands. A lightweight CLI wrapper around Claude Code."
  )
  .version(pkg.version)
  .argument("<task>", "The task to execute in natural language")
  .option("--safe", "Prompt before each action (uses Claude Code permissions)")
  .option(
    "--dry-run",
    "Show what would happen without executing anything"
  )
  .action(async (task: string, options: { safe?: boolean; dryRun?: boolean }) => {
    const mode: Mode = options.dryRun
      ? "dry-run"
      : options.safe
        ? "safe"
        : "default";

    const system = detectSystem();
    const prompt = buildPrompt(task, system, mode);

    const exitCode = await executeWithClaude(prompt, mode);
    process.exit(exitCode);
  });

program.parse();
