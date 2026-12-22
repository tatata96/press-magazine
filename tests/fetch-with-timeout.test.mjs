import assert from "node:assert/strict";
import {createServer} from "node:http";
import {describe, it} from "node:test";
import {fetchWithTimeout, RequestTimeoutError} from "../lib/http/fetch-with-timeout.ts";

function listen(handler) {
  return new Promise((resolve) => {
    const server = createServer(handler);

    server.listen(0, "127.0.0.1", () => {
      resolve({server, url: `http://127.0.0.1:${server.address().port}`});
    });
  });
}

describe("fetchWithTimeout", () => {
  it("returns the response when the server answers in time", async () => {
    const {server, url} = await listen((_request, response) => response.end("ok"));

    try {
      const response = await fetchWithTimeout(url, {}, 1_000);

      assert.equal(await response.text(), "ok");
    } finally {
      server.closeAllConnections();
      server.close();
    }
  });

  it("rejects with RequestTimeoutError when the server never answers", async () => {
    const {server, url} = await listen(() => {});
    const startedAt = Date.now();

    try {
      await assert.rejects(fetchWithTimeout(url, {}, 150), RequestTimeoutError);
      assert.ok(Date.now() - startedAt < 2_000);
    } finally {
      server.closeAllConnections();
      server.close();
    }
  });

  it("passes other network failures through unchanged", async () => {
    await assert.rejects(fetchWithTimeout("http://127.0.0.1:1", {}, 1_000), (error) => {
      return !(error instanceof RequestTimeoutError);
    });
  });
});
