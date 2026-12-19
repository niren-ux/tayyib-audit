"use client";

import { useRef, useState } from "react";
import type { DragEvent, KeyboardEvent } from "react";
import { validateFile } from "@/lib/logic/validateFile";

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read the file."));
    };
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.readAsDataURL(file);
  });
}

export interface ImageDropzoneProps {
  label: string;
  onImageReady: (dataUrl: string, file: File) => void;
  onClear?: () => void;
  loading?: boolean;
  previewSrc?: string | null;
  previewAlt: string;
  inputId: string;
}

export default function ImageDropzone({
  label,
  onImageReady,
  onClear,
  loading = false,
  previewSrc,
  previewAlt,
  inputId,
}: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const errorId = `${inputId}-error`;

  async function handleFile(file: File | undefined) {
    if (!file) return;
    const result = validateFile(file);
    if (!result.ok) {
      setError(`${result.error} Accepted formats: PNG, JPEG, WebP, up to 5 MB.`);
      return;
    }
    setError(null);
    try {
      const dataUrl = await fileToDataUrl(file);
      onImageReady(dataUrl, file);
    } catch {
      setError("Could not read the file. Please try another image (PNG, JPEG, WebP, up to 5 MB).");
    }
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    if (loading) return;
    void handleFile(e.dataTransfer.files?.[0]);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!loading) inputRef.current?.click();
    }
  }

  function clear() {
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
    onClear?.();
  }

  return (
    <div className="space-y-3">
      <div
        role="button"
        tabIndex={0}
        aria-label={label}
        aria-busy={loading}
        aria-describedby={error ? errorId : undefined}
        onKeyDown={onKeyDown}
        onClick={() => !loading && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex min-h-40 cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed bg-white p-6 text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
          dragging ? "border-gold bg-amber-50" : "border-border-slate"
        }`}
      >
        {previewSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={previewSrc} alt={previewAlt} className="max-h-64 rounded-md object-contain" />
        ) : null}
        <p className="text-sm font-medium text-slate-700">{label}</p>
        <p className="text-xs text-slate-500">Drag and drop an image here. PNG, JPEG or WebP, up to 5 MB.</p>
        <button
          type="button"
          tabIndex={-1}
          disabled={loading}
          onClick={(e) => {
            e.stopPropagation();
            inputRef.current?.click();
          }}
          className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
        >
          Choose image
        </button>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          hidden
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        {loading ? (
          <div role="status" className="flex items-center gap-2 text-sm font-medium text-primary">
            <span
              aria-hidden="true"
              className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"
            />
            Analysing…
          </div>
        ) : null}
      </div>
      {previewSrc && onClear ? (
        <button
          type="button"
          onClick={clear}
          disabled={loading}
          className="text-sm text-slate-600 underline disabled:opacity-50"
        >
          Remove image
        </button>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="rounded-md border border-red-300 bg-red-50 p-2 text-sm text-red-800">
          {error}
        </p>
      ) : null}
    </div>
  );
}
