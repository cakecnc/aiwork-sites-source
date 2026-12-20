"use client";

import { useEffect, useState } from "react";
import { PURCHASE_PRODUCTS } from "../site-config";

export default function PurchaseFields({
  ko,
  busy,
}: {
  ko: boolean;
  busy: boolean;
}) {
  const [product, setProduct] = useState<string>(PURCHASE_PRODUCTS[0].id);
  useEffect(() => {
    const sync = () => {
      const id = new URLSearchParams(location.search).get("product");
      if (id && PURCHASE_PRODUCTS.some((p) => p.id === id)) setProduct(id);
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  return (
    <>
      <label>
        {ko ? "관심 상품" : "Product"}
        <select
          name="product"
          value={product}
          disabled={busy}
          onChange={(e) => setProduct(e.target.value)}
        >
          {PURCHASE_PRODUCTS.map((p) => (
            <option key={p.id} value={p.id}>
              {!ko && p.id === "smartstore-pack"
                ? "Naver Smart Store Pack"
                : p.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        {ko ? "이름" : "Name"}
        <input
          name="name"
          required
          minLength={2}
          maxLength={80}
          autoComplete="name"
          disabled={busy}
        />
      </label>
      <label>
        {ko ? "회사명 (선택)" : "Company (optional)"}
        <input
          name="company"
          maxLength={100}
          autoComplete="organization"
          disabled={busy}
        />
      </label>
    </>
  );
}
