import { execFile, type ExecFileException } from "node:child_process";
import { cp, mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const repo = resolve(import.meta.dirname, "../..");
const fixtureArticles = join(repo, "tests/fixtures/site/src/content/articles");
const articlesDir = "src/content/articles";

export interface TestSite {
  root: string;
  /** Runs the production build; rejects with the build output if it fails. */
  build(): Promise<void>;
  /** Paths of all built files, relative to `dist/`, sorted. */
  files(): Promise<string[]>;
  read(file: string): Promise<string>;
  remove(): Promise<void>;
}

/**
 * Copies the real site to a temporary folder, so a test can change its content without touching the repo.
 * Its Articles are replaced by the fixture ones or by none; `extra` adds Articles by filename.
 */
export async function createSite({
  articles,
  extra = {},
}: {
  articles: "fixtures" | "none";
  extra?: Record<string, string>;
}): Promise<TestSite> {
  const root = await mkdtemp(join(tmpdir(), "personal-blog-"));
  for (const path of ["src", "public", "astro.config.mjs", "package.json", "tsconfig.json"]) {
    await cp(join(repo, path), join(root, path), { recursive: true });
  }
  // Dependencies are linked one by one so that Astro's cache (node_modules/.astro) stays in the copy.
  await linkDependencies(root);
  await rm(join(root, articlesDir), { recursive: true });
  await mkdir(join(root, articlesDir));
  if (articles === "fixtures") await cp(fixtureArticles, join(root, articlesDir), { recursive: true });
  for (const [name, markdown] of Object.entries(extra)) {
    await writeFile(join(root, articlesDir, name), markdown);
  }

  return {
    root,
    async build() {
      // Vitest exports these, and Astro would read them as a request for a development build.
      const { NODE_ENV, PROD, DEV, MODE, ...env } = process.env;
      try {
        await run(process.execPath, [join(repo, "node_modules/astro/bin/astro.mjs"), "build", "--root", root], {
          cwd: root,
          env: { ...env, ASTRO_TELEMETRY_DISABLED: "1" },
        });
      } catch (error) {
        const { code, signal, stdout, stderr } = error as ExecFileException;
        throw new Error(`Build failed (${signal ?? `exit code ${code}`}):\n${stdout}\n${stderr}`);
      }
    },
    async files() {
      const entries = await readdir(join(root, "dist"), { recursive: true, withFileTypes: true });
      return entries
        .filter((entry) => entry.isFile())
        .map((entry) => join(entry.parentPath, entry.name).slice(join(root, "dist/").length))
        .sort();
    },
    read: (file) => readFile(join(root, "dist", file), "utf8"),
    remove: () => rm(root, { recursive: true, force: true }),
  };
}

async function linkDependencies(root: string) {
  await mkdir(join(root, "node_modules"));
  for (const name of await readdir(join(repo, "node_modules"))) {
    if (name.startsWith(".")) continue;
    await symlink(join(repo, "node_modules", name), join(root, "node_modules", name));
  }
}
