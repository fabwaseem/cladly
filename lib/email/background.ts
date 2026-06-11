import { after } from "next/server";

type EmailTask = () => Promise<unknown>;

export function runEmailInBackground(label: string, task: EmailTask) {
  const execute = () =>
    task().catch((error) => {
      console.error(`[email] background send failed: ${label}`, {
        error: error instanceof Error ? error.message : error,
      });
    });

  try {
    after(execute);
  } catch {
    void execute();
  }
}
