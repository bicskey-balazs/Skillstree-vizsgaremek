import User from '@/src/models/User'
import React from 'react'

const S3_BASE_URL = "https://vizsgaremek-pfp.s3.eu-north-1.amazonaws.com";



export default function MemberItem({ member, idx }: { member: User, idx: number }) {
  const profileSrc = `${S3_BASE_URL}/${member.profile_picture}`;

  return (
    <li key={member.id || idx} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-slate-200 hover:bg-white/8">
                  
                
                    <img
                      src={profileSrc}
                      alt={`${member.name} profilképe`}
                      className="h-10 w-10 shrink-0 rounded-full object-cover border border-slate-700"
                    />
                  
                  <span className="truncate text-xl">{member.name!}</span>
                </li>
  )
}
