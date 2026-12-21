import { jest } from "@jest/globals";

import RestmoReactive from "../dev/restmo-reactive.js";

class Article extends RestmoReactive {
  static name = "Article";
  static resources = { url: "/api/articles" };
  static attributes = { title: { type: "String" } };
}

const article = () => {
  const record = new Article({ title: "old" });
  record.id = 1;
  return record;
};

const respondWith = (status, body) => {
  global.fetch = jest.fn(() =>
    Promise.resolve({ status, json: () => Promise.resolve(body) }),
  );
};

afterEach(() => {
  delete global.fetch;
});

describe("#updateAttribute", () => {
  it("keeps the new value when the server accepts it", async () => {
    respondWith(200, { ok: true });
    const record = article();

    await expect(record.updateAttribute("title", "new")).resolves.toEqual({
      ok: true,
    });
    expect(record.title).toEqual("new");
  });

  it("puts the old value back on { ok: false }", async () => {
    respondWith(200, { ok: false });
    const record = article();

    await expect(record.updateAttribute("title", "new")).resolves.toEqual({
      ok: false,
    });
    expect(record.title).toEqual("old");
  });

  it("puts the old value back on { ok: false } sent with a 4xx", async () => {
    respondWith(422, { ok: false, errors: { title: ["is too short"] } });
    const record = article();

    await expect(record.updateAttribute("title", "new")).resolves.toMatchObject(
      { ok: false },
    );
    expect(record.title).toEqual("old");
    expect(record.errors.title).toEqual(["is too short"]);
  });

  it("puts the old value back and rethrows on a server error", async () => {
    respondWith(500, {});
    const record = article();

    await expect(record.updateAttribute("title", "new")).rejects.toMatchObject({
      status: 500,
    });
    expect(record.title).toEqual("old");
  });

  it("puts the old value back and rethrows when the body is not JSON", async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        status: 404,
        json: () => Promise.reject(new SyntaxError("Unexpected token '<'")),
      }),
    );
    const record = article();

    await expect(record.updateAttribute("title", "new")).rejects.toMatchObject({
      status: 404,
    });
    expect(record.title).toEqual("old");
  });

  it("puts the old value back and rethrows when the request fails", async () => {
    const failure = new TypeError("Failed to fetch");
    global.fetch = jest.fn(() => Promise.reject(failure));
    const record = article();

    await expect(record.updateAttribute("title", "new")).rejects.toBe(failure);
    expect(record.title).toEqual("old");
  });
});
