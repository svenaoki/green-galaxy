import { bootLines, rootDir, welcomeLines } from "../data/terminal/fs";
import { commandNames, runCommand } from "../lib/terminal/commands";
import { completeInput } from "../lib/terminal/completion";
import { promptLabel } from "../lib/terminal/fs";
import type { OutputLine, TerminalState } from "../lib/terminal/types";

function getElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Terminal element #${id} is missing`);
  }
  return element as T;
}

const scrollEl = getElement<HTMLElement>("terminal-scroll");
const logEl = getElement<HTMLElement>("terminal-log");
const formEl = getElement<HTMLFormElement>("terminal-form");
const promptEl = getElement<HTMLElement>("terminal-prompt");
const inputEl = getElement<HTMLInputElement>("terminal-input");

const state: TerminalState = { cwd: [], history: [] };
const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let bootDone = false;
let skipRequested = false;
let historyIndex = 0;
let draft = "";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function scrollToBottom(): void {
  scrollEl.scrollTop = scrollEl.scrollHeight;
}

function currentPrompt(compact = false): string {
  return promptLabel(state.cwd, compact || window.innerWidth < 480);
}

function updatePrompt(): void {
  promptEl.textContent = currentPrompt();
}

function renderLine(line: OutputLine): HTMLElement {
  const lineEl = document.createElement("div");
  lineEl.className = "term-line";
  if (line.kind) {
    lineEl.classList.add(`term-line--${line.kind}`);
  }

  if (line.prefix) {
    const prefixEl = document.createElement("span");
    prefixEl.className = "term-line__prefix";
    prefixEl.textContent = line.prefix;
    lineEl.append(prefixEl);
  }

  if (line.href) {
    const linkEl = document.createElement("a");
    linkEl.className = "term-line__link";
    linkEl.href = line.href;
    linkEl.textContent = line.text;
    if (/^https?:/i.test(line.href)) {
      linkEl.target = "_blank";
      linkEl.rel = "noopener noreferrer";
    }
    lineEl.append(linkEl);
  } else {
    const textEl = document.createElement("span");
    textEl.className = "term-line__text";
    textEl.textContent = line.text;
    lineEl.append(textEl);
  }

  return lineEl;
}

function appendLines(lines: OutputLine[]): void {
  const fragment = document.createDocumentFragment();
  for (const line of lines) {
    fragment.append(renderLine(line));
  }
  logEl.append(fragment);
  scrollToBottom();
}

function appendEcho(value: string): void {
  appendLines([
    {
      text: value,
      kind: "echo",
      prefix: `${promptLabel(state.cwd)} `,
    },
  ]);
}

function moveCaretToEnd(): void {
  const end = inputEl.value.length;
  inputEl.setSelectionRange(end, end);
}

function clearScreen(): void {
  logEl.replaceChildren();
  scrollToBottom();
}

function requestSkip(): void {
  if (!bootDone) {
    skipRequested = true;
  }
}

window.addEventListener("keydown", requestSkip, true);
window.addEventListener("pointerdown", requestSkip, true);

function finishBoot(): void {
  if (bootDone) {
    return;
  }

  bootDone = true;
  appendLines([{ text: "" }, ...welcomeLines]);
  logEl.setAttribute("aria-live", "polite");
  inputEl.disabled = false;
  updatePrompt();

  if (!coarsePointer) {
    inputEl.focus({ preventScroll: true });
  }

  scrollToBottom();
}

async function typeBootLine(value: string): Promise<void> {
  const lineEl = document.createElement("div");
  lineEl.className = "term-line term-line--muted";
  const textEl = document.createElement("span");
  textEl.className = "term-line__text";
  lineEl.append(textEl);
  logEl.append(lineEl);

  if (reducedMotion || skipRequested) {
    textEl.textContent = value;
    scrollToBottom();
    return;
  }

  for (const character of value) {
    if (skipRequested) {
      textEl.textContent = value;
      break;
    }
    textEl.textContent += character;
    scrollToBottom();
    await sleep(9);
  }
}

async function playBoot(): Promise<void> {
  for (const line of bootLines) {
    if (reducedMotion || skipRequested) {
      appendLines([{ text: line, kind: "muted" }]);
      continue;
    }

    await typeBootLine(line);

    if (!skipRequested) {
      await sleep(110);
    }
  }

  finishBoot();
}

formEl.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!bootDone) {
    requestSkip();
    return;
  }

  const raw = inputEl.value;
  inputEl.value = "";
  draft = "";
  historyIndex = state.history.length;

  const command = raw.trim();
  if (!command) {
    scrollToBottom();
    return;
  }

  state.history.push(command);
  historyIndex = state.history.length;

  appendEcho(command);
  const result = runCommand(command, state);

  if (result.clear) {
    clearScreen();
  }
  if (result.cwd) {
    state.cwd = result.cwd;
    updatePrompt();
  }

  appendLines(result.lines);

  if (!coarsePointer) {
    inputEl.focus({ preventScroll: true });
  }
  scrollToBottom();
});

inputEl.addEventListener("keydown", (event) => {
  if (event.key === "ArrowUp") {
    event.preventDefault();
    if (state.history.length === 0) {
      return;
    }
    if (historyIndex === state.history.length) {
      draft = inputEl.value;
    }
    historyIndex = Math.max(0, historyIndex - 1);
    inputEl.value = state.history[historyIndex] ?? "";
    moveCaretToEnd();
    return;
  }

  if (event.key === "ArrowDown") {
    event.preventDefault();
    if (state.history.length === 0) {
      return;
    }
    if (historyIndex < state.history.length - 1) {
      historyIndex += 1;
      inputEl.value = state.history[historyIndex] ?? "";
    } else {
      historyIndex = state.history.length;
      inputEl.value = draft;
    }
    moveCaretToEnd();
    return;
  }

  if (event.key === "Tab") {
    event.preventDefault();
    if (!bootDone) {
      requestSkip();
      return;
    }

    const completion = completeInput(inputEl.value, state.cwd, rootDir, commandNames);
    if (!completion) {
      return;
    }

    inputEl.value = completion.value;
    moveCaretToEnd();

    if (completion.candidates.length > 1) {
      appendLines([{ text: completion.candidates.join("  "), kind: "muted" }]);
    }
    return;
  }

  if (event.ctrlKey && event.key.toLowerCase() === "l") {
    event.preventDefault();
    clearScreen();
    return;
  }

  if (event.ctrlKey && event.key.toLowerCase() === "u") {
    event.preventDefault();
    inputEl.value = "";
    return;
  }

  if (event.ctrlKey && event.key.toLowerCase() === "c") {
    if (inputEl.selectionStart !== inputEl.selectionEnd) {
      return;
    }
    event.preventDefault();
    appendEcho(`${inputEl.value}^C`);
    inputEl.value = "";
    scrollToBottom();
  }
});

scrollEl.addEventListener("click", () => {
  if (window.getSelection()?.toString()) {
    return;
  }
  if (!bootDone) {
    requestSkip();
    return;
  }
  inputEl.focus({ preventScroll: true });
});

window.addEventListener("resize", updatePrompt);
window.visualViewport?.addEventListener("resize", scrollToBottom);

inputEl.disabled = true;
updatePrompt();
void playBoot();
