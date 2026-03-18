const FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

export class Spinner {
  private interval: ReturnType<typeof setInterval> | null = null;
  private frameIndex = 0;
  private message: string;
  private startTime: number;

  constructor(message: string) {
    this.message = message;
    this.startTime = Date.now();
  }

  start(): void {
    this.frameIndex = 0;
    this.startTime = Date.now();
    this.render();
    this.interval = setInterval(() => {
      this.frameIndex = (this.frameIndex + 1) % FRAMES.length;
      this.render();
    }, 80);
  }

  update(message: string): void {
    this.message = message;
  }

  private render(): void {
    const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
    const time = elapsed > 0 ? `  \x1b[90m(${elapsed}s)\x1b[0m` : "";
    process.stderr.write(
      `\r\x1b[K\x1b[36m${FRAMES[this.frameIndex]}\x1b[0m ${this.message}${time}`
    );
  }

  stop(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
      process.stderr.write("\r\x1b[K");
    }
  }

  done(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
    const elapsed = ((Date.now() - this.startTime) / 1000).toFixed(1);
    process.stderr.write(`\r\x1b[K\x1b[32m✓\x1b[0m Done in ${elapsed}s\n\n`);
  }
}
