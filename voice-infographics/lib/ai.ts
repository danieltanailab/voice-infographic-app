import type { StructuredData } from "@/types";

export async function generateStructuredData(rawText: string): Promise<StructuredData> {
  const response = await fetch("/api/structure", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: rawText })
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Failed to structure text");
  }
  const data = (await response.json()) as StructuredData;
  return data;
}

