# Open requests export

Reads the paginated mock `GET /requests` API, keeps the first `open` record for each id, and writes `open_requests.csv`.

## Install

```bash
npm install
```

## Run the script

```bash
npm start
```

This writes `open_requests.csv` in the current directory:

```csv
id,title
R1,Check meter
R3,"Review pump, then log"
```

## Run the tests

```bash
npm test
```

## Manually test page 2 HTTP 503

Seed an existing CSV, then run the script with the failure flag:

```bash
printf 'previous,export\n' > open_requests.csv
npm start -- --fail-page-2
```

The command exits with code 1 and prints:

```text
GET /requests?page=2 failed with status 503
```

`open_requests.csv` is still:

```text
previous,export
```

## AI usage

I used Cursor with Grok 4.7 and Claude Opus 5.5. Before any code was written, one prompt I used was: "Before writing any code, give me a short plan in TypeScript using tsx and node:test, covering pagination, open-only deduplication in first-seen order, proper CSV quoting, safe error handling when a page returns non-200, and the two repeatable checks (expected CSV and page 2 HTTP 503)." After Cursor generated the code, I reviewed and verified its CSV quoting to confirm that commas in titles are properly escaped and that `open_requests.csv` is only written after all pages return HTTP 200. I checked this by reading the implementation and running `npm test` and `npm start` in the terminal to verify the exact CSV output.
