import { Configuration, PlaidApi, PlaidEnvironments } from "plaid";

// Plaid API client. Credentials are read from server-only env vars and never
// reach the browser. PLAID_ENV selects the host (sandbox for development).
const environment = (process.env.PLAID_ENV ?? "sandbox") as keyof typeof PlaidEnvironments;

const configuration = new Configuration({
  basePath: PlaidEnvironments[environment],
  baseOptions: {
    headers: {
      "PLAID-CLIENT-ID": process.env.PLAID_CLIENT_ID,
      "PLAID-SECRET": process.env.PLAID_SECRET,
    },
  },
});

export const plaid = new PlaidApi(configuration);
