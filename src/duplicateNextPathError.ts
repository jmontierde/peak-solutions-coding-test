export class DuplicateNextPathError extends Error {
  readonly path: string;

  constructor(path: string) {
    super(`Duplicate next path: ${path}`);
    this.name = "DuplicateNextPathError";
    this.path = path;
  }
}
