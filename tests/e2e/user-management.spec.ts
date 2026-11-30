
import {
  test,
  expect,
} from "@playwright/test";

import { loginAs } from "../fixtures/helpers";


test.describe("Admin user management", () => {


  test("Admin can manage a user's complete account lifecycle", async ({ page }) => {

    await loginAs(page, "ADMIN");


    await page.getByRole("link", {
      name: "User Management",
    }).click();


    await expect(
      page.getByRole("heading", {
        name: "User Management",
      })
    ).toBeVisible();


    const suffix = `${Date.now()}`;

    const username = `e2e-user-${suffix}`;

    const email = `${username}@example.test`;

    const initialPassword = `E2E-Initial-${suffix}!Secure`;

    const newPassword = `E2E-Reset-${suffix}!Secure`;


    // 1. Create an account.
    await page.getByLabel("Username").fill(username);

    await page.getByLabel("Email").fill(email);

    await page.getByLabel("First name").fill("Playwright");

    await page.getByLabel("Last name").fill("User");

    await page.getByLabel("Initial password").fill(
      initialPassword
    );

    await page.getByLabel("Role", { exact: true }).selectOption("TECHNICIAN");


    await page.getByRole("button", {
      name: "Create user",
    }).click();


    await expect(
      page.getByRole("status")
    ).toContainText(/created successfully/i);


    const userRow = page.locator("tr").filter({
      hasText: username,
    });


    await expect(userRow).toBeVisible();

    const roleSelect = userRow.getByLabel(
        `Role for ${username}`,
        { exact: true }
      );

    await expect(roleSelect).toHaveValue("TECHNICIAN");


    // 2. Change the role.
    await userRow.getByLabel(
      `Role for ${username}`
    ).selectOption("AUDITOR");


    await userRow.getByRole("button", {
      name: "Save role",
    }).click();


    await expect(
      page.getByRole("status")
    ).toContainText(/role updated/i);


    await expect(roleSelect).toHaveValue("AUDITOR");


    // 3. Reset the password.
    await userRow.getByRole("button", {
      name: "Reset password",
    }).click();


    const resetDialog = page.getByRole("dialog");

    await resetDialog.getByLabel("New password").fill(
      newPassword
    );


    await resetDialog.getByRole("button", {
      name: "Reset password",
    }).click();


    await expect(resetDialog).toHaveCount(0);


    await expect(
      page.getByRole("status")
    ).toContainText(/password reset successfully/i);


    // 4. Deactivate the account.
    await userRow.getByRole("button", {
      name: "Deactivate",
    }).click();


    const deactivateDialog = page.getByRole("dialog");

    await expect(deactivateDialog).toBeVisible();


    await deactivateDialog.getByRole("button", {
      name: "Deactivate user",
    }).click();


    await expect(
      page.getByRole("heading", {
        name: "User deactivated successfully",
      })
    ).toBeVisible();


    await page.getByRole("button", {
      name: "Close",
    }).click();


    await expect(userRow).toContainText("Inactive");


    // 5. Reactivate the account.
    await userRow.getByRole("button", {
      name: "Reactivate",
    }).click();


    const reactivateDialog = page.getByRole("dialog");

    await expect(reactivateDialog).toBeVisible();


    await reactivateDialog.getByRole("button", {
      name: "Reactivate user",
    }).click();


    await expect(
      page.getByRole("heading", {
        name: "User reactivated successfully",
      })
    ).toBeVisible();


    await page.getByRole("button", {
      name: "Close",
    }).click();


    await expect(userRow).toContainText("Active");

  });

});
