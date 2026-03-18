# claude-exec — Design Document (Updated)

## 1. Overview

**claude-exec** is a lightweight CLI wrapper around Claude Code that enables:

Natural language → real system execution in a single command

Example:
claude-exec "convert this jpg to png"

---

## 2. Product Principles

### Zero Thinking
- No flags required
- No setup
- Works instantly

### Local-First
- Runs on your machine
- Uses Claude Code

### Visible Execution
- Always show commands being run

### Fast by Default
- Executes immediately (no prompts)

---

## 3. Core UX

claude-exec "<task>"

Examples:
- claude-exec "convert this jpg to png"
- claude-exec "organize my downloads folder"
- claude-exec "create a python venv and install requests"

---

## 4. Execution Flow

User Input → Enhance Prompt → Claude Code → Execute → Output

---

## 5. Internal Command

Default behavior:

claude -p --dangerously-skip-permissions "<enhanced task>"

---

## 6. Modes

### Default (Fast Mode)
- No confirmations
- Immediate execution

### Safe Mode
claude-exec "task" --safe
- Prompts before execution

### Dry Run
claude-exec "task" --dry-run
- Shows what would happen

---

## 7. Example Commands (Validated)

### File Transformations
- claude-exec "convert jpg to png: ~/Desktop/file.jpg"
- claude-exec "convert all jpg files in Downloads to png"
- claude-exec "resize image to 50%: ~/Desktop/file.jpg"

### File Operations
- claude-exec "create a file on desktop with today's date"
- claude-exec "organize Downloads by file type"
- claude-exec "find largest files in Downloads"

### Dev Tasks
- claude-exec "create python venv and install requests"
- claude-exec "initialize node project with express"
- claude-exec "run tests and fix failures"

### System Insights
- claude-exec "show disk usage and save summary"
- claude-exec "list top memory processes"

### Utilities
- claude-exec "unzip ~/Downloads/archive.zip"
- claude-exec "rename files to remove spaces"

---

## 8. Safety

Future enhancements:
- Command filtering
- Allow/deny rules
- Execution logs

---

## 9. Differentiation

- One-shot execution
- No config required
- Executes instead of suggests
- Clean UX over raw Claude CLI

---

## 10. Positioning

Turn prompts into real commands.

---

## 11. MVP Scope

Must:
- CLI wrapper
- Prompt injection
- Claude invocation
- Output passthrough
- Detect the system and other things to make sure it can work

Nice:
- Safe mode
- Dry run
- Better formatting

---

## 12. Key Insight

claude-exec is a thin UX layer that makes Claude Code feel like a native terminal command.

