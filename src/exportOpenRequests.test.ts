import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { DuplicateNextPathError } from "./duplicateNextPathError";
import { exportOpenRequests } from "./exportOpenRequests";
import type { PageResponse } from "./types";

const projectRoot = path.resolve(__dirname, "..");
const tsxBin = path.join(projectRoot, "node_modules", ".bin", "tsx");
const cliPath = path.join(projectRoot, "src", "index.ts");

const expectedCsv = [
  "id,title",
  "R1,Check meter",
  'R3,"Review pump, then log"',
  "",
].join("\n");

interface CliResult {
  readonly status: number | null;
  readonly stderr: string;
}

function runCli(cwd: string, args: readonly string[]): CliResult {
  const result = spawnSync(tsxBin, [cliPath, ...args], {
    cwd,
    encoding: "utf8",
  });

  return {
    status: result.status,
    stderr: result.stderr,
  };
}

test("writes the expected open requests CSV", () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "open-requests-"));

  try {
    const result = runCli(cwd, []);
    const outputPath = path.join(cwd, "open_requests.csv");

    assert.equal(result.status, 0, result.stderr);
    assert.equal(fs.readFileSync(outputPath, "utf8"), expectedCsv);
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
});

test("--fail-page-2 reports HTTP 503 and leaves an existing CSV untouched", () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "open-requests-"));
  const outputPath = path.join(cwd, "open_requests.csv");
  const original = "previous,export\n";
  fs.writeFileSync(outputPath, original);

  try {
    const result = runCli(cwd, ["--fail-page-2"]);

    assert.equal(result.status, 1);
    assert.equal(result.stderr, "GET /requests?page=2 failed with status 503\n");
    assert.equal(fs.readFileSync(outputPath, "utf8"), original);
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
});

test("a repeated next path is fetched once and the existing CSV stays untouched", () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "open-requests-"));
  const outputPath = path.join(cwd, "open_requests.csv");
  const original = "previous,export\n";
  fs.writeFileSync(outputPath, original);

  const loopedPage: PageResponse = {
    status: 200,
    body: {
      items: [{ id: "R9", title: "Loop", status: "open" }],
      next: "/requests",
    },
  };
  let fetches = 0;

  try {
    assert.throws(
      () => {
        exportOpenRequests(outputPath, () => {
          fetches += 1;
          if (fetches > 2) {
            throw new Error("pagination did not stop");
          }
          return loopedPage;
        });
      },
      (error: unknown) => {
        assert.ok(error instanceof DuplicateNextPathError);
        assert.equal(error.path, "/requests");
        assert.equal(error.message, "Duplicate next path: /requests");
        return true;
      },
    );
    assert.equal(fetches, 1);
    assert.equal(fs.readFileSync(outputPath, "utf8"), original);
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
});
