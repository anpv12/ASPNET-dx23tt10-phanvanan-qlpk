import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const frontendDir = resolve(rootDir, "frontend");

console.log("🚀 Đang khởi động Backend .NET (http://127.0.0.1:1337)...");
const backendProcess = spawn(
  "dotnet",
  [
    "run",
    "--project",
    "backend/Sontam.Cms.csproj",
    "--no-launch-profile",
    "--urls",
    "http://127.0.0.1:1337",
  ],
  {
    cwd: rootDir,
    env: { ...process.env, ASPNETCORE_ENVIRONMENT: "Development" },
    stdio: "inherit",
    shell: process.platform === "win32",
  }
);

console.log("⚡ Đang khởi động Frontend Vite (http://localhost:5173)...");
const frontendProcess = spawn("npm", ["run", "dev"], {
  cwd: frontendDir,
  stdio: "inherit",
  shell: process.platform === "win32",
});

const processes = [backendProcess, frontendProcess];
let isStopping = false;

function cleanup() {
  if (isStopping) return;
  isStopping = true;
  for (const proc of processes) {
    try {
      proc.kill("SIGTERM");
    } catch {
      // Ignore errors when terminating child process
    }
  }
  process.exit(0);
}

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);

backendProcess.on("exit", (code) => {
  if (!isStopping && code !== 0) {
    console.error(`Backend kết thúc với mã lỗi: ${code}`);
    cleanup();
  }
});

frontendProcess.on("exit", (code) => {
  if (!isStopping && code !== 0) {
    console.error(`Frontend kết thúc với mã lỗi: ${code}`);
    cleanup();
  }
});
