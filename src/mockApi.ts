import type { GetPageOptions, PageResponse, RequestsPage } from "./types";

const FIRST_PAGE: RequestsPage = {
  items: [
    { id: "R1", title: "Check meter", status: "open" },
    { id: "R2", title: "Close ticket", status: "closed" },
  ],
  next: "/requests?page=2",
};

const SECOND_PAGE: RequestsPage = {
  items: [
    { id: "R1", title: "Updated title", status: "open" },
    { id: "R3", title: "Review pump, then log", status: "open" },
  ],
  next: null,
};

export function getPage(path: string, options: GetPageOptions): PageResponse {
  if (path === "/requests") {
    return { status: 200, body: FIRST_PAGE };
  }

  if (path === "/requests?page=2") {
    if (options.failPage2) {
      return { status: 503, body: null };
    }

    return { status: 200, body: SECOND_PAGE };
  }

  return { status: 404, body: null };
}
