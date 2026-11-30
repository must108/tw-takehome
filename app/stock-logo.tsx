import Image from "next/image";

export function StockLogo({ domain }: { domain: string }) {
  return (
    <Image
      src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`}
      alt=""
      width={24}
      height={24}
      className="stock-logo"
      unoptimized
    />
  );
}
