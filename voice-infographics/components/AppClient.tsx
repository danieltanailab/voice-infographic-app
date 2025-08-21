"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Recorder from "@/components/Recorder";
import Infographic from "@/components/Infographic";
import { generateStructuredData } from "@/lib/ai";
import type { StructuredData } from "@/types";

export default function AppClient() {
  const [transcript, setTranscript] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [structured, setStructured] = useState<StructuredData | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const canGenerate = useMemo(() => transcript.trim().length > 0, [transcript]);

  const handleGenerate = useCallback(async () => {
    if (!canGenerate) return;
    setIsGenerating(true);
    setErrorMessage("");
    try {
      const result = await generateStructuredData(transcript);
      setStructured(result);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to generate infographic data."
      );
    } finally {
      setIsGenerating(false);
    }
  }, [canGenerate, transcript]);

  const infographicRef = useRef<HTMLDivElement | null>(null);

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-6">
      <section className="rounded-lg border border-black/10 dark:border-white/10 p-4 bg-white dark:bg-black/20">
        <h2 className="text-lg font-semibold mb-2">Record your notes</h2>
        <Recorder onTranscriptChange={(valueOrUpdater) => {
          if (typeof valueOrUpdater === "function") {
            setTranscript((prev) => (valueOrUpdater as (p: string) => string)(prev));
          } else {
            setTranscript(valueOrUpdater);
          }
        }} />
        <div className="mt-4">
          <label className="text-sm font-medium mb-1 block">Transcript</label>
          <textarea
            className="w-full min-h-32 rounded-md border border-black/10 dark:border-white/10 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-neutral-900"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Your transcribed text will appear here. You can also edit it manually."
          />
        </div>
        <div className="flex gap-3 mt-4">
          <button
            className="h-10 px-4 rounded-md bg-blue-600 text-white disabled:opacity-50"
            onClick={handleGenerate}
            disabled={!canGenerate || isGenerating}
          >
            {isGenerating ? "Generating…" : "Generate Infographic"}
          </button>
          {errorMessage && (
            <span className="text-sm text-red-600">{errorMessage}</span>
          )}
        </div>
      </section>

      <section className="rounded-lg border border-black/10 dark:border-white/10 p-4 bg-white dark:bg-black/20">
        <h2 className="text-lg font-semibold mb-4">Infographic</h2>
        <Infographic ref={infographicRef} data={structured} onChange={setStructured} />
      </section>
    </div>
  );
}

