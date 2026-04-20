"use client";

import { useRouter } from "next/navigation";
import React, { useRef, useState } from "react";

export default function InputMessage({ primaryColor, isSelectedChannel }: { primaryColor: string; isSelectedChannel: boolean }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  
  // New state for handling the image attachment
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // We can send if there is EITHER text OR an image, and we aren't already sending
  let canSend = (message.trim().length > 0 || selectedImage !== null) && !isSending;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
       // We can now send because we have an image
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  async function handleSend() {
    if(selectedImage && previewUrl) {
      canSend = true; // We can send if there's an image, even if the message is empty
    }
    if (!canSend) return;
    setIsSending(true);
    
    try {
      let attachmentPath = null;

      // 1. If there's an image, upload it to S3 first
      if (selectedImage) {
        const formData = new FormData();
        formData.append("file", selectedImage);

        // NOTE: Adjust "/api/upload" to whatever your actual upload endpoint is
        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          // Assuming your upload API returns the saved S3 path as 'path'
          attachmentPath = uploadData.path; 
        } else {
          const errorText = await uploadRes.text();
          console.error("Upload failed! Status:", uploadRes.status);
          console.error("Server response:", errorText);
          console.error("Failed to upload image");
          setIsSending(false);
          return; // Stop the message send if upload fails
        }
      }

      // 2. Send the message data, now including the attachment path
      const res = await fetch("/api/messages/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          textcontent: `${message}${selectedImage ? "*>*>*>" : ""}`, // Optionally indicate there's an image
          attachment_path: attachmentPath, // Added the new field here
        }),
      });

      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (res.ok) {
        setMessage("");
        removeImage(); // Clear the attached image upon success
        window.dispatchEvent(new Event("messages:refresh"));
        router.refresh();
      }
    } catch (error) {
        console.error("Error sending message:", error);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Image Preview Area */}
      {previewUrl && (
        <div className="relative w-24 h-24 rounded-lg overflow-hidden border border-slate-700 bg-slate-800">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl} alt="Attachment preview" className="w-full h-full object-cover" />
          <button
            onClick={removeImage}
            className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600"
            aria-label="Remove image"
          >
            <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="2" fill="none">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Input Area */}
      <div className="flex items-center gap-2 rounded-lg px-3 py-2 course-chat-composer">
        {/* Hidden File Input */}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          ref={fileInputRef}
          onChange={handleFileChange}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={!isSelectedChannel}
          className="rounded-md px-2 py-1 text-lg leading-none text-slate-300 hover:bg-white/10"
          aria-label="Attach file"
        >
          +
        </button>

        <input
          type="text"
          placeholder={isSelectedChannel ? `Send message` : `Select a channel to send messages`}
          disabled={!isSelectedChannel}
          className="w-full bg-transparent text-sm text-slate-300 outline-none"
          aria-label="Message input"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void handleSend();
            }
          }}
        />

        <button
          type="button"
          disabled={!canSend}
          onClick={() => void handleSend()}
          className="grid h-9 w-9 place-items-center rounded-md border hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
          style={{ color: primaryColor, borderColor: primaryColor }}
          aria-label="Send message"
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M22 2L11 13" />
            <path d="M22 2L15 22l-4-9-9-4 20-7z" />
          </svg>
        </button>
      </div>
    </div>
  );
}