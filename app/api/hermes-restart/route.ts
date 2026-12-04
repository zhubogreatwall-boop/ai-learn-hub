import { NextResponse } from "next/server";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

// 重启 Hermes 网关（计划任务 Hermes_Gateway）
export async function POST() {
  try {
    // 结束当前网关进程 + 重启计划任务
    const script = `
      $task = "Hermes_Gateway"
      try { Stop-ScheduledTask -TaskName $task -ErrorAction SilentlyContinue } catch {}
      Get-Process -Name "hermes*" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like "*gateway*" } | Stop-Process -Force -ErrorAction SilentlyContinue
      Start-Sleep -Seconds 2
      try { Start-ScheduledTask -TaskName $task } catch { schtasks /Run /TN $task }
      "restarted"
    `;
    const { stdout } = await execFileAsync("powershell", ["-NoProfile", "-Command", script], {
      timeout: 60000,
    });
    return NextResponse.json({ ok: true, output: String(stdout).trim() });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: String(e?.message || e) }, { status: 500 });
  }
}
