import { readFileSync } from "node:fs";

// Execute the actual inline github-script code; substitute only its imports.
export function workflowSteps(name) {
  const text = readFileSync(
    new URL(`../../.github/workflows/${name}.yml`, import.meta.url),
    "utf8",
  );
  const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
  return [...text.matchAll(/^ {10}script: \|\n((?: {12}.*\n|\n)+)/gm)].map((match) => {
    const code = match[1]
      .replace(/^ {12}/gm, "")
      .replace("await import('node:fs/promises')", "deps.fs")
      .replace(
        /await import\(`\$\{process.env.GITHUB_WORKSPACE\}\/scripts\/([a-z-]+)\.mjs`\)/g,
        'deps["$1"]',
      );
    return new AsyncFunction("github", "context", "core", "process", "deps", code);
  });
}

export function workflowCore(vi) {
  const summary = {
    addHeading: vi.fn(() => summary),
    addLink: vi.fn(() => summary),
    write: vi.fn(),
  };
  return { setOutput: vi.fn(), info: vi.fn(), summary };
}
