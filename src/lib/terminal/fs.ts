import type { DirNode, FsNode } from "./types";

export function absolutePath(cwd: string[]): string {
  return `/home/guest${cwd.length ? `/${cwd.join("/")}` : ""}`;
}

export function displayPath(cwd: string[]): string {
  return cwd.length ? `~/${cwd.join("/")}` : "~";
}

export function promptLabel(cwd: string[], compact = false): string {
  if (compact) {
    return `${displayPath(cwd)}$`;
  }

  return `guest@svenschilke.com:${displayPath(cwd)}$`;
}

export function normalizePath(cwd: string[], target: string): string[] | null {
  let raw = target.trim();

  if (raw.startsWith("~") && raw !== "~" && !raw.startsWith("~/")) {
    return null;
  }

  let segments: string[];

  if (raw === "" || raw === "~") {
    segments = [];
  } else {
    if (raw.startsWith("~/")) {
      raw = raw.slice(2);
    }

    if (raw.startsWith("/")) {
      segments = raw.split("/").filter(Boolean);
      if (segments[0] === "home" && segments[1] === "guest") {
        segments = segments.slice(2);
      }
    } else {
      segments = [...cwd, ...raw.split("/").filter(Boolean)];
    }
  }

  const resolved: string[] = [];
  for (const segment of segments) {
    if (segment === ".") {
      continue;
    }
    if (segment === "..") {
      resolved.pop();
      continue;
    }
    resolved.push(segment);
  }

  return resolved;
}

export function getDir(root: DirNode, path: string[]): DirNode | null {
  let node: FsNode = root;

  for (const segment of path) {
    if (node.type !== "dir") {
      return null;
    }
    const next: FsNode | undefined = node.children[segment];
    if (!next) {
      return null;
    }
    node = next;
  }

  return node.type === "dir" ? node : null;
}

export function resolveNode(
  root: DirNode,
  cwd: string[],
  target: string,
): { path: string[]; node: FsNode } | null {
  const path = normalizePath(cwd, target);
  if (!path) {
    return null;
  }

  let node: FsNode = root;
  for (const segment of path) {
    if (node.type !== "dir") {
      return null;
    }
    const next: FsNode | undefined = node.children[segment];
    if (!next) {
      return null;
    }
    node = next;
  }

  return { path, node };
}
