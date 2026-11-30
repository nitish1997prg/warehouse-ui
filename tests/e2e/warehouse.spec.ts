
import {
  test,
  expect,
} from "@playwright/test";

import { loginAs } from "../fixtures/helpers";


test.describe("Warehouse operations", () => {


  test("Technician can load and unload a pallet", async ({ page }) => {

    await loginAs(page, "TECHNICIAN");


    // Open load dialog.
    await page.getByRole("button", {
      name: "Load pallet",
    }).click();


    const dialog = page.getByRole("dialog");

    await expect(dialog).toBeVisible();


    // Generate unique pallet information.
    // This makes the test repeatable.
    const suffix = `${Date.now()}-${process.pid}`;

    const palletNumber = `E2E-${suffix}`;

    const barcode = `BC-${suffix}`;


    await dialog.getByLabel("Pallet number").fill(
      palletNumber
    );

    await dialog.getByLabel("Barcode").fill(
      barcode
    );

    await dialog.getByLabel("Product name").fill(
      "Playwright Test Product"
    );

    await dialog.getByLabel("Quantity").fill("25");


    // Select the first available storage location.
    const destinationSelect = dialog.getByLabel(
      "Destination location"
    );

    const destination = await destinationSelect
      .locator("option")
      .nth(1)
      .getAttribute("value");


    expect(destination).toBeTruthy();


    await destinationSelect.selectOption(destination!);


    // Submit load operation.
    await dialog.getByRole("button", {
      name: "Load pallet",
      exact: true,
    }).click();


    // Successful submission closes the dialog.
    await expect(dialog).toHaveCount(0);


    // Wait for warehouse refresh.
    const occupiedTile = page.getByRole("button", {
      name: `Location ${destination}: OCCUPIED`,
    });

    await expect(occupiedTile).toBeVisible();


    // Inspect the newly loaded pallet.
    await occupiedTile.click();


    await expect(
      page.getByRole("heading", {
        name: "Pallet information",
      })
    ).toBeVisible();


    await expect(
      page.getByText(palletNumber, {
        exact: true,
      }).last()
    ).toBeVisible();


    // Begin unloading.
    await page.getByRole("button", {
      name: "Unload pallet",
    }).click();


    const unloadDialog = page.getByRole("dialog");

    await expect(unloadDialog).toBeVisible();


    await expect(
      unloadDialog.getByText(palletNumber)
    ).toBeVisible();


    // Confirm unload.
    await unloadDialog.getByRole("button", {
      name: "Confirm unload",
    }).click();


    await expect(unloadDialog).toHaveCount(0);


    // Location must return to FREE.
    const freeTile = page.getByRole("button", {
      name: `Location ${destination}: FREE`,
    });

    await expect(freeTile).toBeVisible();


    // Historical pallet information remains in storage.
    await freeTile.click();

    await expect(
      page.getByText("Available storage location")
    ).toBeVisible();

  });


  test("Duplicate pallet numbers are rejected by the API", async ({ page }) => {

    await loginAs(page, "TECHNICIAN");


    await page.getByRole("button", {
      name: "Load pallet",
    }).click();


    const dialog = page.getByRole("dialog");

    const suffix = Date.now();


    // PAL-1001 is part of the seeded demonstration data
    // on a fresh evaluation database.
    await dialog.getByLabel("Pallet number").fill(
      "PAL-1001"
    );

    await dialog.getByLabel("Barcode").fill(
      `BC-DUP-${suffix}`
    );

    await dialog.getByLabel("Product name").fill(
      "Duplicate Test Product"
    );

    await dialog.getByLabel("Quantity").fill("20");


    const destinationSelect = dialog.getByLabel(
      "Destination location"
    );

    const destination = await destinationSelect
      .locator("option")
      .nth(1)
      .getAttribute("value");

    expect(destination).toBeTruthy();

    await destinationSelect.selectOption(destination!);


    await dialog.getByRole("button", {
      name: "Load pallet",
      exact: true,
    }).click();


    // Backend should reject the duplicate.
    await expect(
      dialog.getByRole("alert")
    ).toContainText(/already been used/i);


    // The user remains in the dialog and can correct input.
    await expect(dialog).toBeVisible();

  });


  test("Warehouse grid is usable at a mobile viewport", async ({ page }) => {

    await page.setViewportSize({
      width: 375,
      height: 812,
    });


    await loginAs(page, "TECHNICIAN");


    await expect(
      page.getByRole("heading", {
        name: "Warehouse Map",
      })
    ).toBeVisible();


    await expect(
      page.getByRole("button", {
        name: "Location A1: TRANSFER",
      })
    ).toBeVisible();


    // Verify the overall page does not overflow horizontally.
    const dimensions = await page.evaluate(() => ({
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
    }));


    expect(dimensions.documentWidth).toBeLessThanOrEqual(
      dimensions.viewportWidth
    );

  });

});
