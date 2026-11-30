
import {
  expect,
  type Page,
} from "@playwright/test";


export type TestRole =
  | "ADMIN"
  | "AUDITOR"
  | "TECHNICIAN";


const credentialVariables = {
  ADMIN: {
    username: "EVAL_ADMIN_USERNAME",
    password: "EVAL_ADMIN_PASSWORD",
  },

  AUDITOR: {
    username: "EVAL_AUDITOR_USERNAME",
    password: "EVAL_AUDITOR_PASSWORD",
  },

  TECHNICIAN: {
    username: "EVAL_TECHNICIAN_USERNAME",
    password: "EVAL_TECHNICIAN_PASSWORD",
  },
};


function getCredentials(role: TestRole) {

  const variables = credentialVariables[role];

  const username = process.env[variables.username];
  const password = process.env[variables.password];

  if (!username || !password) {
    throw new Error(
      `Missing environment variables for ${role} test account.`
    );
  }

  return {
    username,
    password,
  };
}


export async function loginAs(
  page: Page,
  role: TestRole
): Promise<void> {

  const credentials = getCredentials(role);

  await page.goto("/login");


  await page.getByLabel("Username").fill(
    credentials.username
  );

  await page.getByLabel("Password").fill(
    credentials.password
  );


  await page.getByRole("button", {
    name: "Sign in",
  }).click();


  await expect(
    page.getByRole("heading", {
      name: "Warehouse Map",
    })
  ).toBeVisible();

}
