import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { getToolLabel, ToolCallIndicator } from "../ToolCallIndicator";

afterEach(() => {
  cleanup();
});

// --- getToolLabel unit tests ---

test("getToolLabel: str_replace_editor create in-progress", () => {
  expect(getToolLabel("str_replace_editor", "create", "/App.tsx", false)).toBe("Creating /App.tsx");
});

test("getToolLabel: str_replace_editor create done", () => {
  expect(getToolLabel("str_replace_editor", "create", "/App.tsx", true)).toBe("Created /App.tsx");
});

test("getToolLabel: str_replace_editor str_replace done", () => {
  expect(getToolLabel("str_replace_editor", "str_replace", "/components/Button.tsx", true)).toBe(
    "Edited /components/Button.tsx"
  );
});

test("getToolLabel: str_replace_editor insert in-progress", () => {
  expect(getToolLabel("str_replace_editor", "insert", "/index.ts", false)).toBe("Editing /index.ts");
});

test("getToolLabel: str_replace_editor view in-progress", () => {
  expect(getToolLabel("str_replace_editor", "view", "/utils.ts", false)).toBe("Reading /utils.ts");
});

test("getToolLabel: str_replace_editor view done", () => {
  expect(getToolLabel("str_replace_editor", "view", "/utils.ts", true)).toBe("Read /utils.ts");
});

test("getToolLabel: str_replace_editor unknown command falls back", () => {
  expect(getToolLabel("str_replace_editor", "undo_edit", "/App.tsx", false)).toBe("Working...");
  expect(getToolLabel("str_replace_editor", "undo_edit", "/App.tsx", true)).toBe("Done");
});

test("getToolLabel: str_replace_editor create with undefined path falls back", () => {
  expect(getToolLabel("str_replace_editor", "create", undefined, false)).toBe("Working...");
  expect(getToolLabel("str_replace_editor", "create", undefined, true)).toBe("Done");
});

test("getToolLabel: file_manager rename in-progress", () => {
  expect(getToolLabel("file_manager", "rename", "/old.tsx", false)).toBe("Renaming /old.tsx");
});

test("getToolLabel: file_manager delete done", () => {
  expect(getToolLabel("file_manager", "delete", "/utils.ts", true)).toBe("Deleted /utils.ts");
});

test("getToolLabel: unknown tool in-progress", () => {
  expect(getToolLabel("some_other_tool", undefined, undefined, false)).toBe("Working...");
});

test("getToolLabel: unknown tool done", () => {
  expect(getToolLabel("some_other_tool", undefined, undefined, true)).toBe("Done");
});

// --- ToolCallIndicator render tests ---

test("ToolCallIndicator in-progress: shows spinner and label", () => {
  const { container } = render(
    <ToolCallIndicator
      toolName="str_replace_editor"
      state="input-available"
      input={{ command: "create", path: "/App.jsx" }}
    />
  );

  expect(screen.getByText("Creating /App.jsx")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

test("ToolCallIndicator output-available: shows green dot and done label", () => {
  const { container } = render(
    <ToolCallIndicator
      toolName="str_replace_editor"
      state="output-available"
      input={{ command: "create", path: "/App.jsx" }}
    />
  );

  expect(screen.getByText("Created /App.jsx")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeNull();
});

test("ToolCallIndicator output-error: treated as done, shows green dot", () => {
  const { container } = render(
    <ToolCallIndicator
      toolName="file_manager"
      state="output-error"
      input={{ command: "delete", path: "/App.jsx" }}
    />
  );

  expect(screen.getByText("Deleted /App.jsx")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
});

test("ToolCallIndicator with no input: renders without crash, shows Working...", () => {
  render(
    <ToolCallIndicator
      toolName="str_replace_editor"
      state="input-streaming"
    />
  );

  expect(screen.getByText("Working...")).toBeDefined();
});
