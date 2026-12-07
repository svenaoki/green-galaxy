import { rootDir } from "../../data/terminal/fs";
import { resume } from "../../data/resume.data";
import { suggest } from "./completion";
import { absolutePath, resolveNode } from "./fs";
import type {
  CommandResult,
  CommandSpec,
  DirNode,
  OutputLine,
  TerminalState,
} from "./types";

const text = (value: string): OutputLine => ({ text: value, kind: "text" });
const muted = (value: string): OutputLine => ({ text: value, kind: "muted" });
const accent = (value: string): OutputLine => ({ text: value, kind: "accent" });
const error = (value: string): OutputLine => ({ text: value, kind: "error" });
const blank = (): OutputLine => ({ text: "" });

export function tokenize(input: string): string[] {
  const tokens: string[] = [];
  const pattern = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let match: RegExpExecArray | null = pattern.exec(input);

  while (match) {
    tokens.push(match[1] ?? match[2] ?? match[3]);
    match = pattern.exec(input);
  }

  return tokens;
}

function readFile(path: string): OutputLine[] {
  const resolved = resolveNode(rootDir, [], path);
  return resolved && resolved.node.type === "file" ? resolved.node.lines : [];
}

function nearestChild(
  dirNode: DirNode,
  fragment: string,
  options: { dirsOnly?: boolean; trailingSlash?: boolean } = {},
): string | null {
  const candidates = Object.values(dirNode.children)
    .filter((child) => (options.dirsOnly ? child.type === "dir" : true))
    .map((child) => {
      const suffix = options.trailingSlash && child.type === "dir" ? "/" : "";
      return `${child.name}${suffix}`;
    });

  return suggest(fragment, candidates);
}

function notFoundLine(
  command: "cat" | "cd",
  target: string,
  state: TerminalState,
): OutputLine {
  const slash = target.lastIndexOf("/");
  const dirTarget = slash >= 0 ? target.slice(0, slash) : ".";
  const fragment = slash >= 0 ? target.slice(slash + 1) : target;
  const resolved = resolveNode(rootDir, state.cwd, dirTarget || "/");

  let hint: string | null = null;
  if (resolved && resolved.node.type === "dir") {
    hint = nearestChild(resolved.node, fragment, {
      dirsOnly: command === "cd",
      trailingSlash: command === "cd",
    });
    if (hint && slash >= 0) {
      hint = `${target.slice(0, slash + 1)}${hint}`;
    }
  }

  return error(
    `${command}: ${target}: No such file or directory${hint ? ` (did you mean '${hint}'?)` : ""}`,
  );
}

const commands: CommandSpec[] = [
  {
    name: "help",
    description: "Show this help",
    run: () => {
      const visible = commands.filter((command) => !command.hidden);
      return {
        lines: [
          accent("Available commands"),
          blank(),
          ...visible.map((command) =>
            text(`  ${command.name.padEnd(12)} ${command.description}`),
          ),
          blank(),
          muted("Files: about.md · cv.md · contact.md · experience/"),
          muted("Tab completes · ↑/↓ history · Ctrl+L clears"),
        ],
      };
    },
  },
  {
    name: "whoami",
    description: "Quick intro",
    run: () => ({
      lines: [
        accent(resume.name),
        muted(`${resume.currentRole} · ${resume.location}`),
        blank(),
        text(
          "I design machine learning and analytics systems that make it from research and proposal to production — across financial services, industrial operations, consumer research, and scientific computing.",
        ),
        blank(),
        muted("more: cat about.md · cat cv.md · cd experience"),
      ],
    }),
  },
  {
    name: "pwd",
    description: "Print working directory",
    run: (_args, state) => ({ lines: [text(absolutePath(state.cwd))] }),
  },
  {
    name: "ls",
    description: "List files",
    usage: "ls [dir]",
    run: (args, state) => {
      const target = args.find((arg) => !arg.startsWith("-")) ?? ".";
      const resolved = resolveNode(rootDir, state.cwd, target);

      if (!resolved) {
        return { lines: [error(`ls: cannot access '${target}': No such file or directory`)] };
      }

      if (resolved.node.type === "file") {
        return { lines: [text(resolved.node.name)] };
      }

      const children = Object.values(resolved.node.children).sort((a, b) => {
        if (a.type !== b.type) {
          return a.type === "dir" ? -1 : 1;
        }
        return a.name.localeCompare(b.name);
      });

      if (children.length === 0) {
        return { lines: [muted("(empty)")] };
      }

      return {
        lines: children.map((child) =>
          child.type === "dir"
            ? accent(`${child.name}/`)
            : text(child.name),
        ),
      };
    },
  },
  {
    name: "cd",
    description: "Change directory",
    usage: "cd <dir>",
    run: (args, state) => {
      const target = args[0] ?? "~";
      const resolved = resolveNode(rootDir, state.cwd, target);

      if (!resolved) {
        return { lines: [notFoundLine("cd", target, state)] };
      }

      if (resolved.node.type === "file") {
        return { lines: [error(`cd: not a directory: ${target}`)] };
      }

      return { lines: [], cwd: resolved.path };
    },
  },
  {
    name: "cat",
    description: "Print a file",
    usage: "cat <file>",
    run: (args, state) => {
      const targets = args.filter((arg) => !arg.startsWith("-"));

      if (targets.length === 0) {
        return { lines: [error("cat: missing operand")] };
      }

      const lines: OutputLine[] = [];

      for (const target of targets) {
        const resolved = resolveNode(rootDir, state.cwd, target);

        if (!resolved) {
          lines.push(notFoundLine("cat", target, state));
          continue;
        }

        if (resolved.node.type === "dir") {
          lines.push(error(`cat: ${target}: Is a directory (try: ls ${target})`));
          continue;
        }

        lines.push(...resolved.node.lines);
      }

      return { lines };
    },
  },
  {
    name: "cv",
    description: "Shortcut for cat cv.md",
    run: () => ({ lines: readFile("cv.md") }),
  },
  {
    name: "experience",
    description: "Overview of past roles",
    run: () => ({ lines: readFile("experience/README.md") }),
  },
  {
    name: "contact",
    description: "How to reach me",
    run: () => ({ lines: readFile("contact.md") }),
  },
  {
    name: "history",
    description: "Previous commands",
    run: (_args, state) => {
      if (state.history.length === 0) {
        return { lines: [muted("No commands yet.")] };
      }

      return {
        lines: state.history.map((command, index) =>
          text(`  ${String(index + 1).padStart(4)}  ${command}`),
        ),
      };
    },
  },
  {
    name: "clear",
    description: "Clear the screen",
    run: () => ({ lines: [], clear: true }),
  },
  {
    name: "date",
    description: "Current date and time",
    run: () => ({ lines: [text(new Date().toString())] }),
  },
  {
    name: "echo",
    description: "Print text",
    usage: "echo <text>",
    run: (args) => ({ lines: [text(args.join(" "))] }),
  },
  {
    name: "sudo",
    description: "Elevate privileges",
    hidden: true,
    run: () => ({
      lines: [
        error("visitor is not in the sudoers file. This incident has been reported."),
        muted("Just kidding. This terminal is read-only."),
      ],
    }),
  },
  {
    name: "rm",
    description: "Remove files",
    hidden: true,
    run: (args) => ({
      lines: [
        error(
          `rm: cannot remove '${args.find((arg) => !arg.startsWith("-")) ?? ""}': Read-only file system`,
        ),
        muted("Nice try. My CV stays."),
      ],
    }),
  },
  {
    name: "exit",
    description: "Exit the shell",
    hidden: true,
    run: () => ({
      lines: [muted("There is no exit. Try 'contact' — I don't bite.")],
    }),
  },
];

export const commandNames = commands
  .filter((command) => !command.hidden)
  .map((command) => command.name);

export function runCommand(input: string, state: TerminalState): CommandResult {
  const tokens = tokenize(input);

  if (tokens.length === 0) {
    return { lines: [] };
  }

  const [name, ...args] = tokens;
  const command = commands.find((candidate) => candidate.name === name);

  if (!command) {
    const guess = suggest(name, commandNames);
    return {
      lines: [
        error(`${name}: command not found`),
        guess ? muted(`did you mean '${guess}'?`) : muted("Type 'help' for a list of commands."),
      ],
    };
  }

  return command.run(args, state);
}
