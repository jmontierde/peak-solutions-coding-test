import path from "node:path";

import { exportOpenRequests } from "./exportOpenRequests";
import { getPage } from "./mockApi";
import { PageFetchError } from "./pageFetchError";

const failPage2 = process.argv.includes("--fail-page-2");
const outputPath = path.join(process.cwd(), "open_requests.csv");

try {
  exportOpenRequests(outputPath, (requestPath) => getPage(requestPath, { failPage2 }));
} catch (error: unknown) {
  if (error instanceof PageFetchError) {
    console.error(error.message);
  } else if (error instanceof Error) {
    console.error(error.message);
  } else {
    console.error("Export failed");
  }

  process.exit(1);
}
