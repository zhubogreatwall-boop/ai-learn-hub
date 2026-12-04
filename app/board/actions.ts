"use server";

import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { revalidatePath } from "next/cache";

const execFileAsync = promisify(execFile);
const PSQL = "D:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe";

async function psql(sql: string): Promise<string> {
  const { stdout } = await execFileAsync(
    PSQL,
    ["-U", "postgres", "-h", "127.0.0.1", "-d", "aihub", "-t", "-A", "-c", sql],
    {
      env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD || "", PGCLIENTENCODING: "UTF8" },
      timeout: 20000,
      maxBuffer: 10 * 1024 * 1024,
      encoding: "utf8",
    }
  );
  return stdout;
}

export async function updateStage(formData: FormData) {
  const id = String(formData.get("id") || "");
  const stage = String(formData.get("stage") || "");
  const allowed = ["inspiration", "writing", "shooting", "editing", "published", "archive"];
  if (!id || !allowed.includes(stage)) return;

  const safeId = id.replace(/'/g, "''");
  const extra =
    stage === "writing"
      ? `, picked_at = COALESCE(picked_at, NOW())`
      : stage === "inspiration"
      ? `, picked_at = NULL, sprint = NULL`
      : "";
  await psql(
    `UPDATE ideas SET stage = '${stage}', updated_at = NOW()${extra} WHERE idea_id = '${safeId}';`
  );
  revalidatePath("/board");
}
