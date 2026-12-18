export class PageFetchError extends Error {
  readonly path: string;
  readonly status: number;

  constructor(path: string, status: number) {
    super(`GET ${path} failed with status ${status}`);
    this.name = "PageFetchError";
    this.path = path;
    this.status = status;
  }
}
