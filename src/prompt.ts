import { SystemInfo } from "./system";

export type Mode = "default" | "safe" | "dry-run";

export function buildPrompt(
  task: string,
  system: SystemInfo,
  mode: Mode
): string {
  const toolsList = system.tools.length > 0 ? system.tools.join(", ") : "none detected";

  const modeInstructions =
    mode === "dry-run"
      ? `- Do NOT execute any commands. Only list the exact commands you would run and explain what each one does.`
      : `- Execute the task directly. Do not ask for confirmation.`;

  return `You are executing a task on the user's system. Be direct and execute immediately.

System info:
- OS: ${system.os}
- Shell: ${system.shell}
- Working directory: ${system.cwd}
- User: ${system.user}
- Available tools: ${toolsList}

Task: ${task}

Instructions:
${modeInstructions}
- Use tools available on this system.
- Do NOT open, launch, or preview any files after creating them. No \`open\`, \`xdg-open\`, \`start\`, or browser commands.
- Do NOT run any commands beyond what is needed to complete the task.
- Show the commands you run.
- Be concise in output.`;
}
