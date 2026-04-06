import { test, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { MessageList } from "../MessageList";
import type { UIMessage } from "ai";

// Mock the MarkdownRenderer component
vi.mock("../MarkdownRenderer", () => ({
  MarkdownRenderer: ({ content }: { content: string }) => <div>{content}</div>,
}));

// Mock ToolCallIndicator to isolate MessageList tests
vi.mock("../ToolCallIndicator", () => ({
  ToolCallIndicator: ({ toolName }: { toolName: string }) => (
    <div data-testid="tool-call-indicator">{toolName}</div>
  ),
}));

afterEach(() => {
  cleanup();
});

test("MessageList shows empty state when no messages", () => {
  render(<MessageList messages={[]} />);

  expect(
    screen.getByText("Start a conversation to generate React components")
  ).toBeDefined();
  expect(
    screen.getByText("I can help you create buttons, forms, cards, and more")
  ).toBeDefined();
});

test("MessageList renders user messages", () => {
  const messages: UIMessage[] = [
    {
      id: "1",
      role: "user",
      parts: [{ type: "text", text: "Create a button component" }],
    },
  ];

  render(<MessageList messages={messages} />);

  expect(screen.getByText("Create a button component")).toBeDefined();
});

test("MessageList renders assistant messages", () => {
  const messages: UIMessage[] = [
    {
      id: "1",
      role: "assistant",
      parts: [{ type: "text", text: "I'll help you create a button component." }],
    },
  ];

  render(<MessageList messages={messages} />);

  expect(
    screen.getByText("I'll help you create a button component.")
  ).toBeDefined();
});

test("MessageList renders messages with parts", () => {
  const messages: any[] = [
    {
      id: "1",
      role: "assistant",
      parts: [
        { type: "text", text: "Creating your component..." },
        {
          type: "tool-str_replace_editor",
          state: "output-available",
          input: { command: "create", path: "/App.jsx" },
        },
      ],
    },
  ];

  render(<MessageList messages={messages} />);

  expect(screen.getByText("Creating your component...")).toBeDefined();
  expect(screen.getByTestId("tool-call-indicator")).toBeDefined();
});

test("MessageList shows content for assistant message with parts", () => {
  const messages: UIMessage[] = [
    {
      id: "1",
      role: "assistant",
      parts: [{ type: "text", text: "Generating your component..." }],
    },
  ];

  render(<MessageList messages={messages} isLoading={true} />);

  expect(screen.getByText("Generating your component...")).toBeDefined();
  expect(screen.queryByText("Generating...")).toBeNull();
});

test("MessageList shows loading state for last assistant message without parts", () => {
  const messages: any[] = [
    {
      id: "1",
      role: "assistant",
    },
  ];

  render(<MessageList messages={messages} isLoading={true} />);

  expect(screen.getByText("Generating...")).toBeDefined();
});

test("MessageList doesn't show loading state for non-last messages", () => {
  const messages: UIMessage[] = [
    {
      id: "1",
      role: "assistant",
      parts: [{ type: "text", text: "First response" }],
    },
    {
      id: "2",
      role: "user",
      parts: [{ type: "text", text: "Another request" }],
    },
  ];

  render(<MessageList messages={messages} isLoading={true} />);

  expect(screen.queryByText("Generating...")).toBeNull();
});

test("MessageList renders reasoning parts", () => {
  const messages: any[] = [
    {
      id: "1",
      role: "assistant",
      parts: [
        { type: "text", text: "Let me analyze this." },
        {
          type: "reasoning",
          text: "The user wants a button component with specific styling.",
        },
      ],
    },
  ];

  render(<MessageList messages={messages} />);

  expect(screen.getByText("Reasoning")).toBeDefined();
  expect(
    screen.getByText("The user wants a button component with specific styling.")
  ).toBeDefined();
});

test("MessageList renders multiple messages in correct order", () => {
  const messages: UIMessage[] = [
    {
      id: "1",
      role: "user",
      parts: [{ type: "text", text: "First user message" }],
    },
    {
      id: "2",
      role: "assistant",
      parts: [{ type: "text", text: "First assistant response" }],
    },
    {
      id: "3",
      role: "user",
      parts: [{ type: "text", text: "Second user message" }],
    },
    {
      id: "4",
      role: "assistant",
      parts: [{ type: "text", text: "Second assistant response" }],
    },
  ];

  const { container } = render(<MessageList messages={messages} />);

  const messageContainers = container.querySelectorAll(".rounded-xl");
  expect(messageContainers).toHaveLength(4);

  expect(messageContainers[0].textContent).toContain("First user message");
  expect(messageContainers[1].textContent).toContain("First assistant response");
  expect(messageContainers[2].textContent).toContain("Second user message");
  expect(messageContainers[3].textContent).toContain("Second assistant response");
});

test("MessageList applies correct styling for user vs assistant messages", () => {
  const messages: UIMessage[] = [
    {
      id: "1",
      role: "user",
      parts: [{ type: "text", text: "User message" }],
    },
    {
      id: "2",
      role: "assistant",
      parts: [{ type: "text", text: "Assistant message" }],
    },
  ];

  render(<MessageList messages={messages} />);

  const userMessage = screen.getByText("User message").closest(".rounded-xl");
  const assistantMessage = screen
    .getByText("Assistant message")
    .closest(".rounded-xl");

  expect(userMessage?.className).toContain("bg-blue-600");
  expect(userMessage?.className).toContain("text-white");
  expect(assistantMessage?.className).toContain("bg-white");
  expect(assistantMessage?.className).toContain("text-neutral-900");
});

test("MessageList handles empty parts array with loading", () => {
  const messages: UIMessage[] = [
    {
      id: "1",
      role: "assistant",
      parts: [],
    },
  ];

  const { container } = render(
    <MessageList messages={messages} isLoading={true} />
  );

  const loadingText = container.querySelectorAll(".text-neutral-500");
  const generatingElements = Array.from(loadingText).filter(
    (el) => el.textContent === "Generating..."
  );
  expect(generatingElements).toHaveLength(1);
});

test("MessageList renders tool call indicator via ToolCallIndicator mock", () => {
  const messages: any[] = [
    {
      id: "1",
      role: "assistant",
      parts: [
        {
          type: "tool-file_manager",
          state: "input-available",
          input: { command: "delete", path: "/old.jsx" },
        },
      ],
    },
  ];

  render(<MessageList messages={messages} />);

  expect(screen.getByTestId("tool-call-indicator")).toBeDefined();
});
