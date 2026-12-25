import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const server = createServer(async (req, res) => {
  try {
    const path = req.url.split("?")[0].replace(/^\/hevy-pwa\//, "");
    if (
      !/^[a-zA-Z0-9._/-]*$/.test(path) ||
      path.includes("..") ||
      path.startsWith("/")
    )
      throw Error();
    const file = path || "index.html";
    const bytes = await readFile("dist/" + file);
    res.setHeader(
      "content-type",
      {
        js: "application/javascript",
        css: "text/css",
        html: "text/html",
        png: "image/png",
        webmanifest: "application/manifest+json",
      }[file.split(".").pop()],
    );
    res.end(bytes);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
  });
  for (const colorScheme of ["light", "dark"]) {
    const p = await browser.newPage({
      colorScheme,
      viewport: { width: 375, height: 812 },
      hasTouch: true,
      isMobile: true,
    });
    p.setDefaultTimeout(4500);
    const errors = [];
    p.context().on("request", (r) => {
      if (
        /^https?:/.test(r.url()) &&
        (new URL(r.url()).origin !==
          "http://127.0.0.1:" + server.address().port ||
          r.method() !== "GET")
      )
        errors.push("Unexpected network request");
    });
    p.on("console", (m) => {
      if (/Content Security Policy/i.test(m.text()))
        errors.push("CSP violation");
    });
    p.on("pageerror", (e) => {
      errors.push(e);
      console.log(e.stack);
    });
    const capture = async (name) => {
      if (!process.env.CAPTURE) return;
      await p.waitForTimeout(380);
      await p.screenshot({
        path: ".tools/" + colorScheme + "-" + name + ".png",
      });
    };
    const theme = async (expected) => {
      await p.waitForFunction(
        (t) => document.documentElement.dataset.theme === t,
        expected,
      );
      const result = await p.evaluate(() => [
        getComputedStyle(document.documentElement).colorScheme,
        document
          .querySelector('meta[name="theme-color"]')
          .content.toLowerCase(),
        getComputedStyle(document.documentElement).backgroundColor,
      ]);
      assert.deepEqual(
        result,
        expected === "dark"
          ? ["dark", "#08090b", "rgb(8, 9, 11)"]
          : ["light", "#f4f6fb", "rgb(244, 246, 251)"],
      );
    };
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    const data = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("repwell.local")));
    const fit = async () =>
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    await p.addInitScript(() => {
      const observer = new MutationObserver(() => {
        if (document.body) {
          window.themeAtBody = document.documentElement.dataset.theme;
          observer.disconnect();
        }
      });
      observer.observe(document, { subtree: true, childList: true });
    });
    await p.goto("http://127.0.0.1:" + server.address().port + "/hevy-pwa/");
    await p.waitForFunction(() => navigator.serviceWorker.controller);
    await fit();
    assert.equal(
      await p.evaluate(
        async () =>
          new URL((await navigator.serviceWorker.ready).scope).pathname,
      ),
      "/hevy-pwa/",
    );
    assert.ok(
      await p.locator('meta[http-equiv="Content-Security-Policy"]').count(),
    );
    await theme(colorScheme);
    assert.equal(await p.evaluate(() => window.themeAtBody), colorScheme);
    await capture("home");
    await click("Workout");
    await click("+ Create new routine");
    await p.getByLabel("Title").fill("Test day");
    await click("+ Add exercises");
    await p.getByPlaceholder("Search exercises").fill("bench press");
    await p
      .getByRole("button", { name: /Bench press/ })
      .first()
      .click();
    await click("Add selected (1)");
    await click("Save");
    await click("Start");
    await p.getByLabel("Weight", { exact: true }).first().fill("50");
    await p.getByRole("checkbox").first().click();
    await click("Pause rest");
    await fit();
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(350);
    await capture("logger");
    await p.reload();
    await p
      .getByText(/Resume/)
      .first()
      .click();
    await click("Resume rest");
    await click("+15s");
    await click("Skip");
    await click("Finish");
    await click("Save workout");
    assert.equal((await data()).workouts.length, 1);
    await click("Workout");
    await click("Start");
    await p.getByLabel("Weight", { exact: true }).first().fill("60");
    await p.getByRole("checkbox").first().click();
    await p.getByText(/New record/).waitFor();
    await click("Skip");
    await click("Finish");
    await click("Save workout");
    await fit();
    await click("Profile");
    await click("Settings");
    const originalData = await data();
    assert.ok(await p.getByLabel("System default").isChecked());
    if (process.env.CAPTURE)
      await p.getByRole("status").waitFor({ state: "hidden" });
    await capture("settings");
    const opposite = colorScheme === "dark" ? "light" : "dark";
    await p.emulateMedia({ colorScheme: opposite });
    await theme(opposite);
    await p
      .getByLabel(colorScheme === "dark" ? "Dark" : "Light", { exact: true })
      .check();
    await theme(colorScheme);
    await p.reload();
    await theme(colorScheme);
    assert.equal(await p.evaluate(() => window.themeAtBody), colorScheme);
    await click("Profile");
    await click("Settings");
    await p.getByLabel("System default").check();
    await theme(opposite);
    await p.emulateMedia({ colorScheme });
    await theme(colorScheme);
    assert.deepEqual(await data(), originalData);
    const event = p.waitForEvent("download");
    await click("Export JSON backup");
    const file = await (await event).path();
    const sample = await data();
    sample.name = "<b>Plain text</b>";
    await p.locator("input[type=file]").setInputFiles({
      name: "test.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(sample)),
    });
    await click("Confirm");
    await p.waitForFunction(() =>
      JSON.parse(localStorage.getItem("repwell.local")).name.includes(
        "Plain text",
      ),
    );
    await click("Home");
    assert.equal(await p.locator("h1").textContent(), "Hi, " + sample.name);
    await click("Profile");
    await click("Settings");
    await p.getByLabel("Display name").fill("Changed");
    await p.locator("input[type=file]").setInputFiles(file);
    await click("Confirm");
    await p.waitForFunction(
      () => JSON.parse(localStorage.getItem("repwell.local")).name === "",
    );
    assert.equal((await data()).name, "");
    await p.context().setOffline(true);
    await p.reload();
    await p.getByText("History", { exact: true }).waitFor();
    await click("Profile");
    await click("Statistics");
    await theme(colorScheme);
    await capture("statistics");
    await click("Profile");
    await click("Calendar");
    await p.getByRole("heading", { name: "Calendar" }).waitFor();
    await fit();
    await fit();
    await click("Home");
    const original = (await data()).workouts[0].date;
    await click("Test day");
    await click("Edit workout");
    await p.getByLabel("Title").fill("Revised");
    await click("Finish");
    await click("Save workout");
    assert.equal((await data()).workouts[0].date, original);
    await click("Revised");
    await click("Delete workout");
    await capture("dialog");
    await click("Cancel");
    assert.equal((await data()).workouts.length, 2);
    await click("Delete workout");
    await click("Confirm");
    await p.getByRole("heading", { name: "History" }).waitFor();
    assert.equal((await data()).workouts.length, 1);
    await click("Profile");
    await click("Measurements");
    await p.getByLabel("Body weight").fill("78.5");
    await click("Add measurement");
    assert.equal((await data()).weights[0].weight, 78.5);
    await click("Profile");
    await click("Exercises");
    await click("+ Custom exercise");
    await p.getByLabel("Muscle", { exact: true }).selectOption("Back");
    await p.getByLabel("Equipment", { exact: true }).selectOption("Cable");
    await p.getByPlaceholder("Exercise name").fill("My row");
    await click("Create");
    await p.getByRole("button", { name: /My row/ }).click();
    await p.getByText("Personal bests").waitFor();
    await click("Workout");
    await click("+ Start empty workout");
    await click("Minimize");
    await click("Resume active workout");
    await p.setViewportSize({ width: 320, height: 640 });
    await fit();
    await click("Discard workout");
    await click("Confirm");
    await p.getByRole("heading", { name: "History" }).waitFor();
    assert.equal((await data()).active, null);
    console.log(
      "PASS offline edit, date preservation, delete, measurements, custom exercise, minimize, discard",
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS routine, sets, pause/resume, recovery, records, save, backup, subpath offline reload and width",
    );
    console.log(
      "PASS appearance, system changes, reload, workout preservation:",
      colorScheme,
    );
    await p.close();
  }
} finally {
  await browser?.close();
  server.close();
}
