export interface ServiceRequest {
  readonly id: string;
  readonly title: string;
  readonly status: string;
}

export interface RequestsPage {
  readonly items: readonly ServiceRequest[];
  readonly next: string | null;
}

export interface PageResponse {
  readonly status: number;
  readonly body: RequestsPage | null;
}

export interface OpenRequest {
  readonly id: string;
  readonly title: string;
}

export interface GetPageOptions {
  readonly failPage2: boolean;
}

export type GetPage = (path: string) => PageResponse;
