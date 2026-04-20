"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { fetchCoursesByOwner } from "@/src/lib/course";

type NavbarProps = {
  username?: string | null;
  imageLink?: string | null;
  isadmin?: boolean;
  coursecreatenumber?: number | null;
  userId?: number | null;
};

export default  function Navbar({ username = null, imageLink = null, isadmin = false, coursecreatenumber = null, userId = null }: NavbarProps) {
  const S3_BASE_URL = "https://vizsgaremek-pfp.s3.eu-north-1.amazonaws.com";

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [ownedCourseCount, setOwnedCourseCount] = useState<number | null>(null);
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    // Only fetch if we have what we need.
    if (!userId || !coursecreatenumber) {
      setOwnedCourseCount(null);
      return;
    }

    (async () => {
      try {
        const courses = await fetchCoursesByOwner(userId);
        if (!cancelled) setOwnedCourseCount(courses.length);
      } catch {
        if (!cancelled) setOwnedCourseCount(null);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [userId, coursecreatenumber]);

  const handleLogout = async () => {
    try {
      await fetch("/api/logout", { method: "POST" });
    } finally {
      setIsMenuOpen(false);
      router.push("/login");
      router.refresh();
    }
  };

  const cantCreateCourse =
    coursecreatenumber === undefined ||
    coursecreatenumber === null ||
    coursecreatenumber < 1 ||
    (ownedCourseCount !== null && ownedCourseCount >= coursecreatenumber);

  return (
    <nav className="app-navbar w-full backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between py-5">
        {/* Logo and Desktop Menu */}
        <div className="flex items-center justify-between w-full md:w-auto">
          <Link href="/">
            <span className="text-2xl font-bold">Skill<span className="text-green-600">Tree</span></span>
          </Link>
          <button
            className="md:hidden text-white focus:outline-none"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h16M4 18h16"
              ></path>
            </svg>
          </button>
        </div>

        {/* Desktop Menu */}
        <div className="hidden md:flex gap-10 items-center">
          <Link href="/">
            <span className="opacity-75 text-xl hover:opacity-100 transition-opacity cursor-pointer">Explore</span>
          </Link>
          {cantCreateCourse ? (
            <span
              aria-disabled="true"
              className="opacity-40 text-xl cursor-not-allowed"
              title="Nem hozhatsz létre több kurzust"
            >
              Create
            </span>
          ) : (
            <Link
              href="/coursebuilder"
              className="opacity-75 text-xl hover:opacity-100 transition-opacity cursor-pointer"
            >
              Create
            </Link>
          )}
          {
            userId ?
              <a href="#my-courses" className="opacity-75 text-xl hover:opacity-100 transition-opacity cursor-pointer">My courses</a>
            :
            ""
          }
          
          <span className="opacity-75 text-xl hover:opacity-100 transition-opacity cursor-pointer">---</span>
        </div>

        {/* User Settings and Login */}
        <div className="hidden md:flex gap-6 items-center justify-end">
          {username ? (
            <>
            <span>{username}</span>
            <div className="relative group inline-flex items-center justify-center">
              <Link href="/usersettings" className="inline-flex items-center justify-center">
              <Image
                src={`${S3_BASE_URL}/${imageLink}`}
                alt={`${username}'s profile`}
                width={800}
                height={800}
                sizes="100px"
                quality={100}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-transparent group-hover:ring-green-400/80 transition duration-200 shadow-md group-hover:shadow-green-500/40"
              />
             
                  
              </Link>

              <div className="absolute right-0 top-full pt-2 invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-opacity">
                <div className="min-w-44 overflow-hidden rounded-xl border border-emerald-700/50 bg-black/80 backdrop-blur-md shadow-lg">
                  <Link
                    href="/usersettings"
                    className="block px-4 py-2 text-sm text-emerald-50/90 hover:bg-emerald-500/10"
                  >
                    Felhasználó Beállítások
                  </Link>
                  {isadmin && (

                  <Link
                    href="/adminsettings"
                    className="block px-4 py-2 text-sm text-emerald-50/90 hover:text-red-600/60 hover:bg-red-700/10"
                  >
                    Admin Beállítások
                  </Link>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-emerald-50/90 hover:text-red-500/60 hover:bg-red-700/10"
                  >
                    Kijelentkezés
                  </button>
                </div>
              </div>
            </div>
            </>
            
          ) : (

          <Link href="/login">
            <div className="bg-green-500 text-black text-xl px-4 py-2 rounded-md hover:bg-green-600 transition-colors">Login</div>
          </Link>
          )}

          
          
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden flex flex-col gap-4 px-4 py-4 bg-black/50">
          <Link href="/">
            <span className="opacity-75 text-lg hover:opacity-100 transition-opacity cursor-pointer">Explore</span>
          </Link>
          {cantCreateCourse ? (
            <span
              aria-disabled="true"
              className="opacity-40 text-lg cursor-not-allowed"
              title="Nem hozhatsz létre több kurzust"
            >
              Create
            </span>
          ) : (
            <Link href="/coursebuilder" className="opacity-75 text-lg hover:opacity-100 transition-opacity cursor-pointer">
              <span className="opacity-75 text-lg hover:opacity-100 transition-opacity cursor-pointer">Create</span>
            </Link>
          )}
          <span className="opacity-75 text-lg hover:opacity-100 transition-opacity cursor-pointer">Advertise</span>
          <span className="opacity-75 text-lg hover:opacity-100 transition-opacity cursor-pointer">---</span>
          {
            username ? (

          <Link href="/usersettings">
            <span className="opacity-75 text-lg hover:opacity-100 transition-opacity cursor-pointer">User Settings</span>
          </Link>
            ) : (
          <Link href="/login">
            <div className="bg-green-500 text-black text-lg px-4 py-2 rounded-md hover:bg-green-600 transition-colors">Login</div>
          </Link>

            )
          }

          {username ? (
            <button
              type="button"
              onClick={handleLogout}
              className="text-left opacity-75 text-lg hover:opacity-100 transition-opacity cursor-pointer"
            >
              Kijelentkezés
            </button>
            ): (
            <></>
            )
          }
        </div>
      )}
    </nav>
  );
}