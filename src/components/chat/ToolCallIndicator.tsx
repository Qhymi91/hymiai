import { Loader2 } from "lucide-react";

export function getToolLabel(
  toolName: string,
  command: string | undefined,
  path: string | undefined,
  isDone: boolean
): string {
  if (toolName === "str_replace_editor") {
    switch (command) {
      case "create":
        return path ? (isDone ? `Created ${path}` : `Creating ${path}`) : (isDone ? "Done" : "Working...");
      case "str_replace":
      case "insert":
        return path ? (isDone ? `Edited ${path}` : `Editing ${path}`) : (isDone ? "Done" : "Working...");
      case "view":
        return path ? (isDone ? `Read ${path}` : `Reading ${path}`) : (isDone ? "Done" : "Working...");
      default:
        return isDone ? "Done" : "Working...";
    }
  }

  if (toolName === "file_manager") {
    switch (command) {
      case "rename":
        return path ? (isDone ? `Renamed ${path}` : `Renaming ${path}`) : (isDone ? "Done" : "Working...");
      case "delete":
        return path ? (isDone ? `Deleted ${path}` : `Deleting ${path}`) : (isDone ? "Done" : "Working...");
      default:
        return isDone ? "Done" : "Working...";
    }
  }

  return isDone ? "Done" : "Working...";
}

interface ToolCallIndicatorProps {
  toolName: string;
  state: string;
  input?: {
    command?: string;
    path?: string;
    new_path?: string;
    [key: string]: unknown;
  };
}

export function ToolCallIndicator({ toolName, state, input }: ToolCallIndicatorProps) {
  const isDone = state === "output-available" || state === "output-error";
  const label = getToolLabel(toolName, input?.command, input?.path, isDone);

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {isDone ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
