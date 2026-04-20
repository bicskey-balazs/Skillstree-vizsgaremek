"use client";

import React from 'react'
import UserPopoutButton from "@/src/components/course/UserPopoutButton";
import type MessageWithUser from '@/src/models/complex/MessageWithUser';

export default function MessageItem({
  message,
  viewerId,
  ownerId,
  token,
  courseId,
}: {
  message: MessageWithUser;
  viewerId?: number;
  ownerId?: number;
  courseId?: number;
  token?: string;
}) {

  const S3_BASE_URL = "https://vizsgaremek-pfp.s3.eu-north-1.amazonaws.com";
  const getImageUrl = (path?: string | null) => {
    if (!path) return "";
    if (path.startsWith("http")) return path;
    return `${S3_BASE_URL}/${path}`;
  };

  const formatHuDateTime = (value: unknown): string => {
    const date = value instanceof Date ? value : new Date(value as string);
    if (Number.isNaN(date.getTime())) return "";

    return new Intl.DateTimeFormat("hu-HU", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "Europe/Budapest",
    }).format(date);
  };

  const profileSrc = getImageUrl(message.sender.profile_picture);
  

  const attachmentSrc = getImageUrl(message.attachments?.[0]?.url);

  return (
   <article key={message.id} className="flex gap-3">
                  <UserPopoutButton
                    user={message.sender}
                    viewerId={viewerId}
                    ownerId={ownerId}
                    courseId={courseId}
                    token={token}
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full text-sm font-bold text-white ${message.color ?? "course-accent-badge"}`}
                    ariaLabel={`Open profile for ${message.sender.name}`}
                  >
                    {profileSrc ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={profileSrc}
                        alt={`${message.sender.name} profilképe`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      message.sender.name.slice(0, 1)
                    )}
                  </UserPopoutButton>
                  <div className="min-w-0 flex flex-col">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <UserPopoutButton
                        user={message.sender}
                        viewerId={viewerId}
                        ownerId={ownerId}
                        courseId={courseId}
                        token={token}
                        className="font-semibold text-slate-100 hover:underline"
                        ariaLabel={`Open profile for ${message.sender.name}`}
                      >
                        {message.sender.name}
                      </UserPopoutButton>
                      <p className="text-xs text-slate-400">{formatHuDateTime(message.updated_at)}</p>
                    </div>
                    
                    {/* Render text content only if it exists */}
                    {(message.textcontent && message.textcontent !== "*>*>*>" ) && (
                        <p className="mt-1 text-sm leading-relaxed text-slate-200">{message.textcontent.replace("*>*>*>", "")}</p> 
                    )}
                    {message.textcontent == "*>*>*>" && (
                        <p className="mt-1 text-sm leading-relaxed text-slate-200"><br /></p>
                    )}

                    {/* NEW: Render the attached image if it exists */}
                    {attachmentSrc && (
                        <div className="mt-2 max-w-sm rounded-lg overflow-hidden border border-slate-700 bg-black/20">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img 
                                src={attachmentSrc} 
                                alt="Csatolt kép" 
                                className="w-full h-auto max-h-80 object-contain"
                            />
                        </div>
                    )}
                  </div>
                </article>
  )
}