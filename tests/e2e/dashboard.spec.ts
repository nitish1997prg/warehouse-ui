
import {
  test,
  expect,
} from "@playwright/test";

import { loginAs } from "../fixtures/helpers";


test.describe("Auditor dashboard", () => {


  test("Auditor can inspect current occupancy and seven-day history", async ({ page }) => {

    await loginAs(page, "AUDITOR");


    await page.getByRole("link", {
      name: "Dashboard",
    }).click();


    await expect(
      page.getByRole("heading", {
        name: "Auditor Dashboard",
      })
    ).toBeVisible();


    // Current statistics.
    await expect(
      page.getByText("Storage capacity", { exact: true })
    ).toBeVisible();

    await expect(
        page.getByText("Occupied locations", { exact: true })
      ).toBeVisible();

      await expect(
        page.getByText("Free locations", { exact: true })
      ).toBeVisible();

      await expect(
        page.getByText("Occupancy percentage", { exact: true })
      ).toBeVisible();


    // Seven-day chart.
    await expect(
      page.getByRole("img", {
        name: /Seven-day stacked chart/,
      })
    ).toBeVisible();


    // Pallet inspection.
    await expect(
      page.getByRole("heading", {
        name: "Seven-day occupancy history",
      })
    ).toBeVisible();

    await expect(
      page.getByRole("heading", {
        name: "Currently stored pallets",
      })
    ).toBeVisible();

    await expect(
      page.getByRole("heading", {
        name: "Recently unloaded pallets",
      })
    ).toBeVisible();

  });

});


test("Dashboard is usable at a mobile viewport", async ({ page }) => {

  await page.setViewportSize({
    width: 375,
    height: 812,
  });

  await loginAs(page, "AUDITOR");

  await page.getByRole("link", {
    name: "Dashboard",
  }).click();

  await expect(
    page.getByRole("heading", {
      name: "Auditor Dashboard",
    })
  ).toBeVisible();

  const dimensions = await page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    viewportWidth: window.innerWidth,
  }));

  expect(dimensions.documentWidth).toBeLessThanOrEqual(
    dimensions.viewportWidth
  );

});