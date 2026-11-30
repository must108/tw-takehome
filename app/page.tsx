import Link from "next/link";
import { StockLogo } from "./stock-logo";
import { stocks } from "@/lib/stocks";

export default function Home() {
  return (
    <main className="shell">
      <header className="page-heading">
        <h1>Stock Directory</h1>
        <p>Company profiles and daily closing prices for {stocks.length} U.S. stocks.</p>
      </header>

      <table className="directory" aria-label="Stock directory">
        <thead>
          <tr>
            <th scope="col">Company</th>
            <th scope="col">Exchange</th>
          </tr>
        </thead>
        <tbody>
          {stocks.map(({ symbol, name, exchange, domain }) => (
            <tr key={symbol}>
              <th scope="row">
                <Link href={`/stocks/${symbol}`} prefetch={false} className="stock-link">
                  <StockLogo domain={domain} />
                  <span className="ticker">{symbol}</span>
                  <span>{name}</span>
                </Link>
              </th>
              <td>{exchange}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
