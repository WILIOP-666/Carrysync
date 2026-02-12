import { useState, useEffect } from "react";
import { IconAssets } from "@/components/icon-assets";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserMenuContent } from "@/components/user-menu-content";
import { usePage } from "@inertiajs/react";
import type { SharedData } from "@/types";
import { Link } from '@inertiajs/react';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import { edit } from '@/routes/profile';

export default function Navbar() {
  const [isSaving, setIsSaving] = useState(true);
  const page = usePage<SharedData>();
  const { auth } = page.props;
  const cleanup = useMobileNavigation();

  useEffect(() => {
    // simulasi: berubah dari Saving → Saved setelah 2 detik
    const timer = setTimeout(() => setIsSaving(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full flex items-center justify-between bg-white border border-gray-200 rounded-xl px-6 py-4 shadow-sm">
      {/* === LEFT SECTION === */}
      <div className="flex items-center gap-4">
        {/* Drag Handle */}
        <IconAssets name="dots-grid" className="w-5 h-5 opacity-70 cursor-grab" />

        {/* Title */}
        <div className="flex items-center gap-2">
          <h1 className="text-[18px] font-semibold text-gray-800">
            Interlace Studies
          </h1>
          <IconAssets name="chevron-down" className="w-4 h-4 opacity-70" />
        </div>

        {/* Saving Indicator */}
        <div className="flex items-center gap-2 ml-4">
          {isSaving ? (
            <>
              <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-sm text-gray-500">Saving...</span>
            </>
          ) : (
            <>
              <IconAssets name="checkmark-circle-02" className="w-5 h-5" />
              <span className="text-sm text-gray-500 transition-opacity duration-300">
                Saved
              </span>
            </>
          )}
        </div>
      </div>

      {/* === RIGHT SECTION === */}
      <div className="flex items-center gap-3">
        <button className="bg-[#4747A4] w-9 h-9 text-white rounded-lg flex items-center justify-center shadow hover:opacity-90 transition">
          <IconAssets name="plus" className="w-6 h-6" />
        </button>

        <div className="relative bg-white border rounded-lg w-9 h-9 flex items-center justify-center hover:bg-gray-100 transition cursor-pointer">
          <IconAssets name="bell" className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 text-[10px] text-white flex items-center justify-center rounded-full">
            1
          </span>
        </div>

        <div className="bg-white border rounded-lg w-9 h-9 flex items-center justify-center hover:bg-gray-100 transition cursor-pointer">
          <IconAssets name="mail-03" className="w-5 h-5" />
        </div>

        {/* SETTINGS BUTTON - NOW FUNCTIONAL */}
        <Link
          href={edit()}
          as="button"
          prefetch
          onClick={cleanup}
          className="bg-white border rounded-lg w-9 h-9 flex items-center justify-center hover:bg-gray-100 transition cursor-pointer"
        >
          <IconAssets name="setting-01" className="w-5 h-5" />
        </Link>

        <div className="bg-white border rounded-lg w-9 h-9 flex items-center justify-center hover:bg-gray-100 transition cursor-pointer">
          <IconAssets name="Search" className="w-5 h-5" />
        </div>

        {/* DROPDOWN MENU FOR AVATAR */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className="relative flex items-center cursor-pointer hover:opacity-80 transition">
              <img
                src="/assets/Avatar.svg"
                className="w-10 h-10 rounded-full object-cover"
                alt="avatar"
              />
              <IconAssets name="chevron-down" className="w-4 h-4 ml-2 opacity-70" />
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end">
            <UserMenuContent user={auth.user} />
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}