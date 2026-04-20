"use client";

import React, { useEffect, useState } from 'react';
import MessageItem from './MessageItem'
import type MessageWithUser from '@/src/models/complex/MessageWithUser';

type MessagesSectionProps = {
  activetextchannelid: number | undefined;
  pollIntervalMs?: number;
  viewerId?: number;
  ownerId?: number;
  courseId?: number;
  token?: string;
};

function extractMessages(payload: unknown): MessageWithUser[] {
  if (Array.isArray(payload)) return payload as MessageWithUser[];
  if (!payload || typeof payload !== "object") return [];
  const obj = payload as Record<string, unknown>;
  const data = obj.data;
  return Array.isArray(data) ? (data as MessageWithUser[]) : [];
}

export default function MessagesSection({
  activetextchannelid,
  pollIntervalMs = 4000,
  viewerId,
  ownerId,
  courseId,
  token,
}: MessagesSectionProps) {
  const [messages, setMessages] = useState<MessageWithUser[]>([]);
 
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    let intervalId: number | null = null;

    const tick = async () => {
      try {
        if (!activetextchannelid) {
          if (!cancelled) setMessages([]);
          return;
        }

        const res = await fetch(`/api/text_channels/${activetextchannelid}/messages/0`, {
          method: "GET",
          headers: {
            accept: "application/json",
          },
          cache: "no-store",
          credentials: "include",
          signal: controller.signal,
        });

        if (res.status === 401) {
          window.location.href = "/login";
          return;
        }

        if (!res.ok) return;

        const text = await res.text();
        let payload: unknown = text;
        try {
          payload = text ? (JSON.parse(text) as unknown) : null;
        } catch {
          payload = text;
        }

        const next = extractMessages(payload);
        if (!cancelled) setMessages(next);
      } catch {
        // ignore polling errors
      }
    };

    const onRefresh = () => {
      void tick();
    };

    window.addEventListener("messages:refresh", onRefresh);

    // initial load + polling
    void tick();
    intervalId = window.setInterval(() => {
      void tick();
    }, pollIntervalMs);

    return () => {
      cancelled = true;
      window.removeEventListener("messages:refresh", onRefresh);
      controller.abort();
      if (intervalId !== null) window.clearInterval(intervalId);
    };
  }, [activetextchannelid, pollIntervalMs]);
          
      
  return (
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
              {!activetextchannelid ? (
                <p className="text-xs text-slate-400">Nincs kiválasztott csatorna.</p>
              ) : null}
              {messages.map((message) => (
                <MessageItem
                  key={message.id}
                  message={message}
                  viewerId={viewerId}
                  ownerId={ownerId}
                  courseId={courseId}
                  token={token}
                />
              ))}
            </div>
  )
}
