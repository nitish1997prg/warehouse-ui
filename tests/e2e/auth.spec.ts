
import {
  test,
  expect,
} from "@playwright/test";

import { loginAs } from "../fixtures/helpers";


test.describe("Authentication and role-based navigation", () => {


  test("Admin can access all application sections", async ({ page }) => {

    await loginAs(page, "ADMIN");


    await expect(
      page.getByRole("link", {
        name: "Warehouse Map",
      })
    ).toBeVisible();


    await expect(
      page.getByRole("link", {
        name: "Dashboard",
      })
    ).toBeVisible();


    await expect(
      page.getByRole("link", {
        name: "Shuttle",
      })
    ).toBeVisible();


    await expect(
      page.getByRole("link", {
        name: "User Management",
      })
    ).toBeVisible();


    // Verify the dashboard is accessible.
    await page.getByRole("link", {
      name: "Dashboard",
    }).click();


    await expect(
      page.getByRole("heading", {
        name: "Auditor Dashboard",
      })
    ).toBeVisible();

  });


  test("Auditor can inspect the dashboard but cannot operate stock", async ({ page }) => {

    await loginAs(page, "AUDITOR");


    await expect(
      page.getByRole("link", {
        name: "Dashboard",
      })
    ).toBeVisible();


    await expect(
      page.getByRole("link", {
        name: "User Management",
      })
    ).toHaveCount(0);


    await expect(
      page.getByRole("button", {
        name: "Load pallet",
      })
    ).toHaveCount(0);


    await page.getByRole("link", {
      name: "Dashboard",
    }).click();


    await expect(
      page.getByRole("heading", {
        name: "Auditor Dashboard",
      })
    ).toBeVisible();

  });


  test("Technician can operate stock but cannot access admin or dashboard pages", async ({ page }) => {

    await loginAs(page, "TECHNICIAN");


    await expect(
      page.getByRole("link", {
        name: "Warehouse Map",
      })
    ).toBeVisible();


    await expect(
      page.getByRole("link", {
        name: "Shuttle",
      })
    ).toBeVisible();


    await expect(
      page.getByRole("link", {
        name: "Dashboard",
      })
    ).toHaveCount(0);


    await expect(
      page.getByRole("link", {
        name: "User Management",
      })
    ).toHaveCount(0);


    await expect(
      page.getByRole("button", {
        name: "Load pallet",
      })
    ).toBeVisible();


    // Attempt direct navigation to a restricted route.
    await page.goto("/dashboard");


    await expect(page).toHaveURL(/\/warehouse$/);


    await expect(
      page.getByRole("heading", {
        name: "Warehouse Map",
      })
    ).toBeVisible();

  });

});
