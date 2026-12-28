import { describe, expect, test } from "bun:test";
import { requestErrorMessage } from "./request-error";

describe("requestErrorMessage", () => {
  test("prefers the route's own message over the request summary", () => {
    const error = Object.assign(new Error('[GET] "/x": 401'), {
      data: { statusMessage: "Join the room again." },
    });

    expect(requestErrorMessage(error, "Fallback")).toBe("Join the room again.");
    expect(requestErrorMessage({ statusMessage: "Not found" }, "Fallback")).toBe("Not found");
  });

  test("falls back instead of showing technical details", () => {
    expect(requestErrorMessage(new Error('[GET] "/x": fetch failed'), "Fallback")).toBe("Fallback");
    expect(requestErrorMessage(undefined, "Fallback")).toBe("Fallback");
  });
});
