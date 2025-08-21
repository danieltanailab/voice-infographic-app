"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  onTranscriptChange: (valueOrUpdater: string | ((prev: string) => string)) => void;
};

export default function Recorder({ onTranscriptChange }: Props) {
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [permissionError, setPermissionError] = useState<string>("");
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const SpeechRecognitionImpl = (window as Window).SpeechRecognition || (window as Window).webkitSpeechRecognition;
    if (!SpeechRecognitionImpl) {
      setPermissionError("Speech recognition is not supported in this browser.");
      return;
    }
    const recognition: SpeechRecognition = new SpeechRecognitionImpl();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.continuous = true;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let combined = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        combined += event.results[i][0].transcript;
      }
      onTranscriptChange((prev) => {
        const nextText = `${prev}\n${combined}`.trim();
        return nextText;
      });
    };

    recognition.onerror = (_event: Event) => {
      setPermissionError("Speech recognition error.");
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
    return () => {
      recognition.stop();
    };
  }, [onTranscriptChange]);

  const handleToggle = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    if (isRecording) {
      recognition.stop();
      setIsRecording(false);
    } else {
      try {
        onTranscriptChange("");
        recognition.start();
        setIsRecording(true);
        setPermissionError("");
      } catch {
        setPermissionError("Unable to start recording.");
      }
    }
  }, [isRecording, onTranscriptChange]);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <button
          className={`h-10 px-4 rounded-md text-white ${
            isRecording ? "bg-red-600" : "bg-green-600"
          }`}
          onClick={handleToggle}
        >
          {isRecording ? "Stop" : "Record"}
        </button>
        {permissionError && (
          <span className="text-sm text-red-600">{permissionError}</span>
        )}
      </div>
      <p className="text-xs text-neutral-500">
        Uses the browser’s Web Speech API. If unsupported, type or paste your notes
        into the transcript box.
      </p>
    </div>
  );
}

