# Stock Directory

A Next.js App Router application for browsing 15 U.S. stocks. Alpha Vantage supplies company profiles and the latest 100 daily trading sessions.

## Run locally

1. Install dependencies with `pnpm install --frozen-lockfile`.
2. Create a `.env` file beside `package.json` and set `ALPHA_VANTAGE_API_KEY` to your [Alpha Vantage key](https://www.alphavantage.co/support/#api-key).
3. Run `pnpm dev` and open [localhost:3000](http://localhost:3000).

Run `pnpm lint` and `pnpm build` to check the project.

Alpha Vantage lists [Company Overview](https://www.alphavantage.co/documentation/#company-overview) as premium and [compact daily prices](https://www.alphavantage.co/documentation/#daily) as available to free keys. If your key only supports prices, the price history still loads and the company overview is hidden. Missing fields in a successful overview response show N/A.

Daily change compares each close with the previous trading session. The oldest available row shows N/A because its previous close falls outside the API response. The API key stays on the server, and opening the directory does not use any API calls.

Company marks use public website favicons served by Google.
