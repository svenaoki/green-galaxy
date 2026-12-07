export type LineKind =
  | "text"
  | "muted"
  | "accent"
  | "error"
  | "heading"
  | "bullet"
  | "link"
  | "echo";

export interface OutputLine {
  text: string;
  kind?: LineKind;
  href?: string;
  prefix?: string;
}

export interface FileNode {
  type: "file";
  name: string;
  lines: OutputLine[];
}

export interface DirNode {
  type: "dir";
  name: string;
  children: Record<string, FsNode>;
}

export type FsNode = FileNode | DirNode;

export interface TerminalState {
  cwd: string[];
  history: string[];
}

export interface CommandResult {
  lines: OutputLine[];
  clear?: boolean;
  cwd?: string[];
}

export interface CommandSpec {
  name: string;
  description: string;
  usage?: string;
  hidden?: boolean;
  run: (args: string[], state: TerminalState) => CommandResult;
}
