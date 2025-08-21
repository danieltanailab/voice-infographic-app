"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import type { StructuredData } from "@/types";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

type Props = {
  data: StructuredData | null;
  onChange: (data: StructuredData | null) => void;
};

const Infographic = forwardRef<HTMLDivElement, Props>(function Infographic(
  { data, onChange },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useImperativeHandle(ref, () => containerRef.current as HTMLDivElement);

  const handleExportPdf = async () => {
    const node = containerRef.current;
    if (!node) return;
    const canvas = await html2canvas(node, { backgroundColor: null, scale: 2 });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
    const width = pdf.internal.pageSize.getWidth();
    const height = (canvas.height * width) / canvas.width;
    pdf.addImage(imgData, "PNG", 0, 0, width, height);
    pdf.save(`${data?.title || "infographic"}.pdf`);
  };

  const handleFieldChange = (
    path: (string | number)[],
    value: string
  ) => {
    if (!data) return;
    const setAtPath = (input: unknown, index: number): unknown => {
      const key = path[index];
      const isLast = index === path.length - 1;
      if (Array.isArray(input) && typeof key === "number") {
        const clone = [...input];
        if (isLast) {
          clone[key] = value;
          return clone;
        }
        clone[key] = setAtPath(clone[key], index + 1);
        return clone;
      }
      if (!Array.isArray(input) && typeof key === "string") {
        const base = (input as Record<string, unknown>) || {};
        const clone: Record<string, unknown> = { ...base };
        if (isLast) {
          clone[key] = value;
          return clone;
        }
        clone[key] = setAtPath(clone[key], index + 1);
        return clone;
      }
      return input;
    };

    const next = setAtPath(data, 0) as StructuredData;
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-3">
        <button
          className="h-10 px-4 rounded-md bg-neutral-800 text-white disabled:opacity-50"
          onClick={handleExportPdf}
          disabled={!data}
        >
          Export to PDF
        </button>
      </div>

      <div
        ref={containerRef}
        className="w-full bg-white text-neutral-900 rounded-lg shadow p-6 border border-black/10"
      >
        {!data ? (
          <div className="text-sm text-neutral-500">No infographic yet. Generate above.</div>
        ) : (
          <div className="flex flex-col gap-5">
            <div>
              <input
                className="w-full text-2xl font-bold bg-transparent outline-none"
                value={data.title}
                onChange={(e) => handleFieldChange(["title"], e.target.value)}
              />
              {data.summary && (
                <textarea
                  className="mt-2 w-full text-sm text-neutral-600 bg-transparent outline-none"
                  value={data.summary}
                  onChange={(e) => handleFieldChange(["summary"], e.target.value)}
                />
              )}
            </div>
            {data.metrics && data.metrics.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {data.metrics.map((m, idx) => (
                  <div key={idx} className="rounded-md border p-3 text-center">
                    <input
                      className="w-full text-sm font-medium text-neutral-500 text-center bg-transparent outline-none"
                      value={m.label}
                      onChange={(e) => handleFieldChange(["metrics", idx, "label"], e.target.value)}
                    />
                    <input
                      className="w-full text-xl font-semibold text-center bg-transparent outline-none"
                      value={m.value}
                      onChange={(e) => handleFieldChange(["metrics", idx, "value"], e.target.value)}
                    />
                  </div>
                ))}
              </div>
            )}
            <div className="grid md:grid-cols-2 gap-4">
              {data.sections.map((section, sIdx) => (
                <div key={sIdx} className="rounded-md border p-4">
                  <input
                    className="w-full font-semibold text-neutral-800 bg-transparent outline-none"
                    value={section.heading}
                    onChange={(e) => handleFieldChange(["sections", sIdx, "heading"], e.target.value)}
                  />
                  <ul className="mt-2 list-disc pl-5 text-sm">
                    {section.bullets.map((b, bIdx) => (
                      <li key={bIdx} className="mb-1">
                        <input
                          className="w-full bg-transparent outline-none"
                          value={b}
                          onChange={(e) => handleFieldChange(["sections", sIdx, "bullets", bIdx], e.target.value)}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {data.timeline && data.timeline.length > 0 && (
              <div className="rounded-md border p-4">
                <h3 className="font-semibold mb-2">Timeline</h3>
                <ol className="space-y-2">
                  {data.timeline.map((t, tIdx) => (
                    <li key={tIdx} className="grid grid-cols-[160px_1fr] gap-3 items-start">
                      <input
                        className="bg-transparent outline-none font-medium"
                        value={t.dateOrPhase}
                        onChange={(e) => handleFieldChange(["timeline", tIdx, "dateOrPhase"], e.target.value)}
                      />
                      <input
                        className="bg-transparent outline-none"
                        value={t.description}
                        onChange={(e) => handleFieldChange(["timeline", tIdx, "description"], e.target.value)}
                      />
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {data.actionItems && data.actionItems.length > 0 && (
              <div className="rounded-md border p-4">
                <h3 className="font-semibold mb-2">Action Items</h3>
                <ul className="list-disc pl-5 text-sm">
                  {data.actionItems.map((a, aIdx) => (
                    <li key={aIdx}>
                      <input
                        className="w-full bg-transparent outline-none"
                        value={a}
                        onChange={(e) => handleFieldChange(["actionItems", aIdx], e.target.value)}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

export default Infographic;

