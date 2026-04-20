"use client";

import React, { useRef, useState } from "react";

type Props = {
  token?: string;
  onUploadSuccess?: (url: string) => void;
};

export default function LessonVideoUploader({ token, onUploadSuccess }: Props) {
  const [status, setStatus] = useState<"idle" | "requesting" | "uploading" | "success" | "error">("idle");
  const [fileName, setFileName] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isBusy = status === "requesting" || status === "uploading";
  const canUpload = Boolean(token);

  const getGenerateUrlEndpoint = () => {
    const base = (process.env.NEXT_PUBLIC_API_BASE || "").trim().replace(/\/+$/, "");
    if (base) return `${base}/upload/generate-video-url`;

    // Fallback: keep parity with the existing CourseBuilder uploader.
    return "http://skillstree-vizsgaremek-backend.jcloud.jedlik.cloud/api/upload/generate-video-url";
  };

  const uploadVideo = async (selectedFile: File) => {
    if (!token) return;

    try {
      setStatus("requesting");
      setFileName(selectedFile.name);

      const extension = selectedFile.name.split(".").pop();

      const backendResponse = await fetch(getGenerateUrlEndpoint(), {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          file_name: selectedFile.name,
          content_type: selectedFile.type,
          extension,
        }),
      });

      if (!backendResponse.ok) {
        setStatus("error");
        return;
      }

      const data = (await backendResponse.json().catch(() => null)) as any;
      const cloudflareUploadUrl =
        data && typeof data.upload_url === "string"
          ? data.upload_url
          : data && data.upload_url && typeof data.upload_url.url === "string"
            ? data.upload_url.url
            : "";

      const publicVideoUrl = data && typeof data.preview_video_url === "string" ? data.preview_video_url : "";

      if (!cloudflareUploadUrl || !publicVideoUrl) {
        setStatus("error");
        return;
      }

      setStatus("uploading");

      const cloudflareResponse = await fetch(cloudflareUploadUrl, {
        method: "PUT",
        body: selectedFile,
        headers: {
          "Content-Type": selectedFile.type,
        },
      });

      if (!cloudflareResponse.ok) {
        setStatus("error");
        return;
      }

      setStatus("success");
      onUploadSuccess?.(publicVideoUrl);
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="w-full">
      <input
        type="file"
        accept="video/*"
        ref={fileInputRef}
        onChange={(e) => {
          const selectedFile = e.target.files?.[0];
          if (!selectedFile) return;
          uploadVideo(selectedFile);
        }}
        disabled={!canUpload || isBusy}
        className="hidden"
      />

      <button
        type="button"
        onClick={() => {
          if (!canUpload || isBusy) return;
          fileInputRef.current?.click();
        }}
        disabled={!canUpload || isBusy}
        className="flex w-full items-center justify-between gap-3 rounded-md border border-white/10 bg-black/25 px-3 py-2 text-left text-sm text-white/80 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="min-w-0">
          <span className="block text-xs font-semibold text-white/70">
            {status === "idle"
              ? "Upload video"
              : status === "requesting"
                ? "Securing connection..."
                : status === "uploading"
                  ? "Uploading..."
                  : status === "success"
                    ? "Upload complete (click to replace)"
                    : "Upload failed (click to retry)"}
          </span>
          <span className="mt-0.5 block truncate text-xs text-white/50">
            {fileName || (canUpload ? "MP4, MOV, WEBM, AVI" : "No token" )}
          </span>
        </span>

        <span className="shrink-0 text-xs font-semibold text-white/60">
          {status === "success" ? "Done" : isBusy ? "..." : "Choose"}
        </span>
      </button>
    </div>
  );
}
