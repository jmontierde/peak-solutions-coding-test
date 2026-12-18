import fs from "node:fs";

import { toCsv } from "./csv";
import { DuplicateNextPathError } from "./duplicateNextPathError";
import { PageFetchError } from "./pageFetchError";
import type { GetPage, OpenRequest } from "./types";

function collectOpenRequests(getPage: GetPage): readonly OpenRequest[] {
  const openRequests: OpenRequest[] = [];
  const seenIds = new Set<string>();
  const visitedPaths = new Set<string>();
  let requestPath: string | null = "/requests";

  while (requestPath !== null) {
    if (visitedPaths.has(requestPath)) {
      throw new DuplicateNextPathError(requestPath);
    }

    visitedPaths.add(requestPath);
    const currentPath = requestPath;
    const response = getPage(currentPath);

    if (response.status !== 200 || response.body === null) {
      throw new PageFetchError(currentPath, response.status);
    }

    for (const item of response.body.items) {
      if (item.status !== "open" || seenIds.has(item.id)) {
        continue;
      }

      seenIds.add(item.id);
      openRequests.push({ id: item.id, title: item.title });
    }

    requestPath = response.body.next;
  }

  return openRequests;
}

export function exportOpenRequests(outputPath: string, getPage: GetPage): void {
  const csv = toCsv(collectOpenRequests(getPage));
  fs.writeFileSync(outputPath, csv, "utf8");
}
