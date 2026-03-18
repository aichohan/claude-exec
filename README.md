# claude-exec

Turn natural language into real system commands.

```bash
claude-exec "convert all jpg files in Downloads to png"
```

claude-exec takes what you say and makes it happen — no flags to memorize, no syntax to look up. Just describe what you want in plain English and it executes directly on your machine using [Claude Code](https://docs.anthropic.com/en/docs/claude-code).

## Install

```bash
npm install -g claude-exec
```

**Prerequisite:** [Claude Code CLI](https://docs.anthropic.com/en/docs/claude-code) must be installed and authenticated.

## Usage

```bash
claude-exec "<task>"
```

### Examples

**File operations**
```bash
claude-exec "organize my Downloads folder by file type"
claude-exec "find the 10 largest files on my desktop"
claude-exec "rename all files in this folder to remove spaces"
```

**File creation & transformation**
```bash
claude-exec "create an svg of a cat"
claude-exec "convert this jpg to png: ~/Desktop/photo.jpg"
claude-exec "resize all images in this folder to 50%"
```

**Dev tasks**
```bash
claude-exec "create a python venv and install requests"
claude-exec "initialize a node project with express"
claude-exec "run the tests and fix any failures"
```

**System info**
```bash
claude-exec "show disk usage summary"
claude-exec "list the top 10 memory-hungry processes"
```

## Options

### Default mode

```bash
claude-exec "task"
```

Executes immediately with no confirmations. Claude analyzes your system, picks the right commands, and runs them.

### Safe mode

```bash
claude-exec "task" --safe
```

Claude Code will prompt you for permission before each action. Use this when you want to review commands before they run.

### Dry run

```bash
claude-exec "task" --dry-run
```

Shows exactly what commands would be executed without actually running anything. Good for previewing complex operations.

### Other flags

| Flag | Description |
|------|-------------|
| `--help` | Show usage information |
| `--version` | Show version number |

## How it works

1. **Detects your system** — OS, shell, available tools (git, python, ffmpeg, etc.)
2. **Enhances your prompt** — adds system context so the right commands are chosen for your environment
3. **Executes via Claude Code** — runs the task with real-time status feedback
4. **Shows results** — displays what was done with a clean output

## Security

**claude-exec runs commands directly on your system.** Understand these risks before using it:

### Default mode skips permission checks

By default, claude-exec runs with `--dangerously-skip-permissions`, meaning Claude Code will execute commands without asking for confirmation. This is intentional — it's what makes `claude-exec` fast — but it means:

- Files can be created, modified, or deleted
- System commands run immediately
- Packages can be installed
- Network requests can be made

**If you're unsure about a task, use `--safe` or `--dry-run` first.**

### Recommendations

- **Use `--dry-run` first** for destructive-sounding tasks ("delete", "remove", "clean up")
- **Use `--safe` mode** when working with important files or unfamiliar operations
- **Be specific** in your prompts — "delete temp files in ~/Downloads" is safer than "clean up my system"
- **Don't run claude-exec with elevated privileges** (`sudo`) unless you fully understand what the task will do
- **Review the output** — claude-exec shows what commands were run so you can verify what happened

### What claude-exec does NOT do

- It does not send your files to any external service (everything runs locally via Claude Code)
- It does not open, launch, or preview files after creating them
- It does not run commands beyond what is needed to complete your task

## Requirements

- Node.js 18+
- [Claude Code CLI](https://docs.anthropic.com/en/docs/claude-code) installed and authenticated

## License

MIT
