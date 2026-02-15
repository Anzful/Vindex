"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function VinSearchForm() {
  const [vin, setVin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const cleaned = vin.toUpperCase().trim();
    if (!/^[A-HJ-NPR-Z0-9]{17}$/i.test(cleaned)) {
      setError("Please enter a valid 17-character VIN");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/check-vin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vin: cleaned }),
      });

      if (res.status === 401) {
        router.push("/login");
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }

      router.push(`/report/${cleaned}`);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-xl space-y-4">
      <div className="flex gap-2">
        <Input
          placeholder="Enter VIN (e.g. 1HGBH41JXMN109186)"
          value={vin}
          onChange={(e) => setVin(e.target.value.toUpperCase())}
          maxLength={17}
          className="h-12 text-lg font-mono tracking-wider"
        />
        <Button type="submit" size="lg" disabled={loading} className="px-8">
          {loading ? "Checking..." : "Check VIN"}
        </Button>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </form>
  );
}
