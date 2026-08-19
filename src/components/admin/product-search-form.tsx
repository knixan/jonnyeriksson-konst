"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Input } from "@/components/ui/input";

export function ProductSearchForm({
  initialValue = "",
}: {
  initialValue?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialValue);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const trimmed = query.trim();
      router.replace(
        trimmed
          ? `/admin/produkter?sok=${encodeURIComponent(trimmed)}`
          : "/admin/produkter",
      );
    }, 300);
    return () => clearTimeout(timeout);
  }, [query, router]);

  return (
    <Input
      type="search"
      value={query}
      onChange={(event) => setQuery(event.target.value)}
      placeholder="Sök produkter..."
      aria-label="Sök produkter"
      className="w-64"
    />
  );
}
