import { execSync } from "child_process";
import os from "os";

export interface SystemInfo {
  os: string;
  arch: string;
  shell: string;
  cwd: string;
  user: string;
  hostname: string;
  tools: string[];
}

const COMMON_TOOLS = [
  "git",
  "python3",
  "python",
  "node",
  "npm",
  "docker",
  "ffmpeg",
  "convert",
  "curl",
  "wget",
  "jq",
  "tar",
  "zip",
  "unzip",
  "brew",
  "apt",
  "pip",
  "pip3",
  "cargo",
  "go",
  "java",
  "gcc",
  "make",
  "cmake",
];

function detectTools(): string[] {
  const available: string[] = [];
  for (const tool of COMMON_TOOLS) {
    try {
      execSync(`command -v ${tool}`, { stdio: "ignore" });
      available.push(tool);
    } catch {
      // not installed
    }
  }
  return available;
}

function getOsDescription(): string {
  const platform = os.platform();
  const release = os.release();
  const arch = os.arch();

  switch (platform) {
    case "darwin":
      try {
        const version = execSync("sw_vers -productVersion", {
          encoding: "utf-8",
        }).trim();
        return `macOS ${version} (${arch})`;
      } catch {
        return `macOS (${arch})`;
      }
    case "linux":
      try {
        const name = execSync(
          'cat /etc/os-release | grep "^PRETTY_NAME" | cut -d= -f2 | tr -d \'"\'',
          { encoding: "utf-8" }
        ).trim();
        return `${name} (${arch})`;
      } catch {
        return `Linux ${release} (${arch})`;
      }
    case "win32":
      return `Windows (${arch})`;
    default:
      return `${platform} ${release} (${arch})`;
  }
}

export function detectSystem(): SystemInfo {
  return {
    os: getOsDescription(),
    arch: os.arch(),
    shell: process.env.SHELL || "unknown",
    cwd: process.cwd(),
    user: os.userInfo().username,
    hostname: os.hostname(),
    tools: detectTools(),
  };
}
