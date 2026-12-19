import { describe, expect, it } from "vitest";
import { HSTS, withHsts } from "./hsts";

describe("withHsts", () => {
  it("adds the header on our https sites, keeping status, body and other headers", async () => {
    const res = withHsts("https://www.pyaarse.net/shop", new Response("hi", { status: 201, headers: { "content-type": "text/plain" } }));
    expect(res.headers.get("strict-transport-security")).toBe(HSTS);
    expect(res.status).toBe(201);
    expect(res.headers.get("content-type")).toBe("text/plain");
    expect(await res.text()).toBe("hi");
    expect(withHsts("https://admin.pyaarse.net/login", new Response("")).headers.get("strict-transport-security")).toBe(HSTS);
  });

  it("works on redirects and responses with read-only headers", () => {
    const res = withHsts("https://pyaarse.net/", Response.redirect("https://www.pyaarse.net/", 308));
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe("https://www.pyaarse.net/");
    expect(res.headers.get("strict-transport-security")).toBe(HSTS);
  });

  it("leaves plain http, local development and an existing header alone", () => {
    expect(withHsts("http://www.pyaarse.net/", new Response("")).headers.get("strict-transport-security")).toBeNull();
    expect(withHsts("https://localhost:8787/", new Response("")).headers.get("strict-transport-security")).toBeNull();
    const own = new Response("", { headers: { "strict-transport-security": "max-age=60" } });
    expect(withHsts("https://www.pyaarse.net/", own).headers.get("strict-transport-security")).toBe("max-age=60");
  });
});
