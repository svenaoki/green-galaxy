import { resolveNode } from "./fs";
import type { DirNode } from "./types";

export interface CompletionResult {
  value: string;
  candidates: string[];
}

function commonPrefix(values: string[]): string {
  if (values.length === 0) {
    return "";
  }

  let prefix = values[0];
  for (const value of values.slice(1)) {
    while (!value.startsWith(prefix) && prefix.length > 0) {
      prefix = prefix.slice(0, -1);
    }
  }

  return prefix;
}

function levenshtein(a: string, b: string): number {
  const rows = b.length + 1;
  const cols = a.length + 1;
  let previous = Array.from({ length: cols }, (_, index) => index);

  for (let row = 1; row < rows; row += 1) {
    const current = [row];
    for (let col = 1; col < cols; col += 1) {
      const cost = a[col - 1] === b[row - 1] ? 0 : 1;
      current[col] = Math.min(
        current[col - 1] + 1,
        previous[col] + 1,
        previous[col - 1] + cost,
      );
    }
    previous = current;
  }

  return previous[cols - 1];
}

export function suggest(input: string, candidates: string[]): string | null {
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  const prefixes = candidates.filter((candidate) => candidate.startsWith(trimmed));
  if (prefixes.length > 0) {
    return prefixes.sort((a, b) => a.length - b.length)[0];
  }

  let best: string | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const candidate of candidates) {
    const distance = levenshtein(trimmed, candidate);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = candidate;
    }
  }

  const limit = trimmed.length <= 3 ? 1 : 2;
  return bestDistance <= limit ? best : null;
}

export function completeInput(
  input: string,
  cwd: string[],
  root: DirNode,
  commandNames: string[],
): CompletionResult | null {
  const trimmedStart = input.replace(/^\s+/, "");
  const endsWithSpace = /\s$/.test(input);

  if (!trimmedStart.includes(" ") && !endsWithSpace) {
    const matches = commandNames
      .filter((name) => name.startsWith(trimmedStart))
      .sort((a, b) => a.localeCompare(b));

    if (matches.length === 0) {
      return null;
    }
    if (matches.length === 1) {
      return { value: `${matches[0]} `, candidates: [] };
    }

    return { value: commonPrefix(matches), candidates: matches };
  }

  const words = trimmedStart.trimEnd().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return null;
  }

  const command = words[0];
  const fragment = endsWithSpace ? "" : words[words.length - 1];
  const prefixWords = endsWithSpace ? words : words.slice(0, -1);
  const base = prefixWords.length > 0 ? `${prefixWords.join(" ")} ` : "";

  const slash = fragment.lastIndexOf("/");
  const dirPart = slash >= 0 ? fragment.slice(0, slash + 1) : "";
  const namePart = slash >= 0 ? fragment.slice(slash + 1) : fragment;
  const dirTarget = dirPart ? dirPart.slice(0, -1) : ".";

  const resolved =
    dirTarget === "" || dirTarget === "/"
      ? resolveNode(root, cwd, "/")
      : resolveNode(root, cwd, dirTarget);

  if (!resolved || resolved.node.type !== "dir") {
    return null;
  }

  const dirsOnly = command === "cd";
  const matches = Object.values(resolved.node.children)
    .filter((child) => (dirsOnly ? child.type === "dir" : true))
    .filter((child) => child.name.startsWith(namePart))
    .sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === "dir" ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    })
    .map((child) => {
      const suffix = child.type === "dir" ? "/" : "";
      const label = `${dirPart}${child.name}${suffix}`;
      return {
        label,
        value: `${base}${label}${child.type === "dir" ? "" : " "}`,
        fragment: `${dirPart}${child.name}${suffix}`,
      };
    });

  if (matches.length === 0) {
    return null;
  }
  if (matches.length === 1) {
    return { value: matches[0].value, candidates: [] };
  }

  const shared = commonPrefix(matches.map((match) => match.fragment));
  const update = shared.length > fragment.length;
  return {
    value: update ? `${base}${shared}` : input,
    candidates: matches.map((match) => match.label),
  };
}
