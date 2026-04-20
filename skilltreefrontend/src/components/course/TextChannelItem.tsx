"use client";

import TextChannel from '@/src/models/TextChannel';
import { useRouter } from 'next/navigation';
import React from 'react'

export default function TextChannelItem({
  channel,
  isActive,
}: {
  channel: TextChannel;
  isActive: boolean;
}) {
  const router = useRouter();

  async function selectChannel(channelId: number) {
    const res = await fetch(`/api/navigation/select-text-channel`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ channel_id: channelId }),
    });

    if (res.status === 401) {
      window.location.href = "/login";
      return;
    }

    if (res.ok) {
      router.refresh();
    } else {
      console.error("Failed to select text channel:", res.status, await res.text().catch(() => ""));
    }
  }

  return (
    <button
                    onClick={() => selectChannel(channel.id)}
                    key={channel.id}
                    type="button"
                    className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm transition-colors ${
                      isActive
                        ? "text-white course-accent-active"
                        : "text-slate-300 hover:bg-white/8 hover:text-white"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span className="text-slate-500">#</span>
                      {channel.channel_name}
                    </span>
                     <span className="h-2 w-2 rounded-full course-accent-dot" />
                  </button>
  )
}
