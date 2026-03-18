import { spawn } from "child_process";
import { Mode } from "./prompt";
import { Spinner } from "./spinner";

// --- Tool name to friendly action verb ---
const TOOL_ACTIONS: Record<string, string> = {
  Bash: "Running",
  Read: "Reading",
  Edit: "Editing",
  Write: "Writing",
  Glob: "Finding files",
  Grep: "Searching",
  WebFetch: "Fetching",
  WebSearch: "Searching web",
  NotebookEdit: "Editing notebook",
};

function shortenPath(filepath: string): string {
  const parts = filepath.split("/");
  if (parts.length <= 3) return filepath;
  return ".../" + parts.slice(-2).join("/");
}

function shortenCommand(cmd: string): string {
  const maxLen = 50;
  if (cmd.length <= maxLen) return cmd;
  return cmd.slice(0, maxLen - 3) + "...";
}

/**
 * Try to extract a displayable value from accumulated partial JSON.
 * We look for the first string value (command, file_path, pattern, etc.)
 */
function extractFromPartialJson(json: string): string | null {
  // Match first complete string value: "key": "value"
  const match = json.match(/"(?:command|file_path|pattern|query|url)":\s*"([^"]+)"/);
  if (match) return match[1];

  // Fallback: match first incomplete string value being streamed
  const partial = json.match(/"(?:command|file_path|pattern|query|url)":\s*"([^"]*?)$/);
  if (partial && partial[1].length > 3) return partial[1];

  return null;
}

export function executeWithClaude(
  prompt: string,
  mode: Mode
): Promise<number> {
  return new Promise((resolve) => {
    const args = [
      "-p",
      "--output-format", "stream-json",
      "--verbose",
      "--include-partial-messages",
    ];

    if (mode !== "safe") {
      args.push("--dangerously-skip-permissions");
    }

    const spinner = new Spinner("Connecting...");
    spinner.start();

    let buffer = "";
    let finalText = "";
    let hasResult = false;
    let stepCount = 0;
    let currentTool = "";
    let partialJson = "";

    const child = spawn("claude", args, {
      stdio: ["pipe", "pipe", "pipe"],
    });

    function stepPrefix(): string {
      return stepCount > 1 ? `[step ${stepCount}] ` : "";
    }

    function processEvent(raw: Record<string, unknown>): void {
      const type = raw.type as string;

      // --- system.init ---
      if (type === "system" && raw.subtype === "init") {
        const model = (raw.model as string) || "claude";
        const shortModel = model.replace(/\[.*\]/, "");
        spinner.update(`${stepPrefix()}Connected to ${shortModel} · Analyzing task...`);
        return;
      }

      // --- stream_event (granular streaming) ---
      if (type === "stream_event") {
        const event = raw.event as Record<string, unknown> | undefined;
        if (!event) return;
        const eventType = event.type as string;

        // message_start — Claude is thinking
        if (eventType === "message_start") {
          if (stepCount === 0) {
            spinner.update(`${stepPrefix()}Analyzing task...`);
          }
          return;
        }

        // content_block_start — we know the tool/text type immediately
        if (eventType === "content_block_start") {
          const block = event.content_block as Record<string, unknown> | undefined;
          if (!block) return;

          if (block.type === "tool_use") {
            stepCount++;
            currentTool = (block.name as string) || "tool";
            partialJson = "";
            const action = TOOL_ACTIONS[currentTool] || currentTool;
            spinner.update(`${stepPrefix()}${action}...`);
          } else if (block.type === "text") {
            spinner.update(`${stepPrefix()}Generating response...`);
          }
          return;
        }

        // content_block_delta — streaming tool input or text
        if (eventType === "content_block_delta") {
          const delta = event.delta as Record<string, unknown> | undefined;
          if (!delta) return;

          if (delta.type === "input_json_delta" && delta.partial_json) {
            partialJson += delta.partial_json as string;
            const value = extractFromPartialJson(partialJson);
            if (value) {
              const action = TOOL_ACTIONS[currentTool] || currentTool;
              let display: string;
              if (currentTool === "Bash") {
                display = shortenCommand(value);
              } else if (["Read", "Edit", "Write"].includes(currentTool)) {
                display = shortenPath(value);
              } else {
                display = value.length > 50 ? value.slice(0, 47) + "..." : value;
              }
              spinner.update(`${stepPrefix()}${action} → ${display}`);
            }
          }
          // text_delta — keep showing "Generating response..."
          return;
        }

        // content_block_stop — tool input is complete, about to execute
        if (eventType === "content_block_stop") {
          if (currentTool) {
            spinner.update(`${stepPrefix()}Executing...`);
          }
          return;
        }

        // message_stop — message complete, waiting for tool result or done
        if (eventType === "message_stop") {
          return;
        }

        return;
      }

      // --- assistant (full message, fallback for non-partial mode) ---
      if (type === "assistant") {
        const message = raw.message as Record<string, unknown> | undefined;
        if (!message) return;
        const content = message.content as Array<Record<string, unknown>> | undefined;
        if (!content) return;

        for (const block of content) {
          if (block.type === "tool_use") {
            const name = block.name as string;
            const input = block.input as Record<string, unknown> || {};
            const action = TOOL_ACTIONS[name] || name;

            if (name === "Bash" && input.command) {
              spinner.update(`${stepPrefix()}${action} → ${shortenCommand(String(input.command))}`);
            } else if (["Read", "Edit", "Write"].includes(name) && input.file_path) {
              spinner.update(`${stepPrefix()}${action} → ${shortenPath(String(input.file_path))}`);
            }
          }
        }
        return;
      }

      // --- user (tool result) ---
      if (type === "user") {
        spinner.update(`${stepPrefix()}Processing results...`);
        currentTool = "";
        partialJson = "";
        return;
      }

      // --- result ---
      if (type === "result") {
        hasResult = true;
        finalText = (raw.result as string) || "";
        return;
      }
    }

    child.stdout.on("data", (data: Buffer) => {
      buffer += data.toString();
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          processEvent(JSON.parse(line));
        } catch {
          // skip malformed lines
        }
      }
    });

    child.stdin.write(prompt);
    child.stdin.end();

    child.on("close", (code) => {
      if (hasResult && finalText) {
        spinner.done();
        process.stdout.write(finalText + "\n");
      } else {
        spinner.stop();
      }
      resolve(code ?? 1);
    });

    child.on("error", (err) => {
      spinner.stop();
      if ((err as NodeJS.ErrnoException).code === "ENOENT") {
        console.error(
          "Error: Claude Code CLI not found.\n" +
            "Install it from: https://docs.anthropic.com/en/docs/claude-code"
        );
      } else {
        console.error(`Error spawning claude: ${err.message}`);
      }
      resolve(1);
    });
  });
}
