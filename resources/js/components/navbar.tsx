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
    <div className="w-full flex items-center justify-between bg-white border border-gray-200   px-6 py-4 shadow-xs">
      {/* === LEFT SECTION === */}
      <div className="flex items-center gap-4">
        {/* Drag Handle */}
        <IconAssets name="dots-grid" className="w-4 h-4 opacity-70 cursor-grab" />

        {/* Title */}
        <div className="flex items-center gap-2">
          <h1 className="text-base font-semibold text-crm-h1-dark-p-text">
            Interlace Studies
          </h1>
          {/* <IconAssets name="chevron-down" className="w-4 h-4 opacity-70" /> */}
        </div>

        {/* Saving Indicator */}
        <div className="flex items-center gap-1 mt-0.5">
          {isSaving ? (
            <>
              <div className="w-3 h-3 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs text-crm-grey-h3">Saving...</span>
            </>
          ) : (
            <>
              <IconAssets name="checkmark-circle-02" className="w-3 h-3" />
              <span className="text-xs text-crm-grey-h3 transition-opacity duration-300 mt-0.5">
                Saved
              </span>
            </>
          )}
        </div>
      </div>

      {/* === RIGHT SECTION === */}
      <div className="flex items-center gap-3">
        <button className="bg-primary w-8 h-8 text-white rounded-lg flex items-center justify-center shadow hover:opacity-90 transition" aria-label="Add new">
          <IconAssets name="plus" className="w-4 h-4" />
        </button>

        <button className="relative bg-white border rounded-lg w-8 h-8 flex items-center justify-center hover:bg-gray-100 transition cursor-pointer" aria-label="Notifications">
          <IconAssets name="bell" className="w-4 h-4" />
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-crm-danger-400 text-[7px] text-white flex items-center justify-center rounded-full p- border border-white">
            1
          </span>
        </button>

        <button className="bg-white border rounded-lg w-8 h-8 flex items-center justify-center hover:bg-gray-100 transition cursor-pointer" aria-label="Messages">
          <IconAssets name="mail-03" className="w-4 h-4" />
        </button>

        {/* SETTINGS BUTTON - NOW FUNCTIONAL */}
        <Link href={edit()} aria-label="Settings" as="button" prefetch onClick={cleanup} className="bg-white border rounded-lg w-8 h-8 flex items-center justify-center hover:bg-gray-100 transition cursor-pointer">
          <IconAssets name="setting-01" className="w-4 h-4" />
        </Link>

        <button className="bg-white border rounded-lg w-8 h-8 flex items-center justify-center hover:bg-gray-100 transition cursor-pointer" aria-label="Search">
          <IconAssets name="Search" className="w-4 h-4" />
        </button>

        {/* DROPDOWN MENU FOR AVATAR */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="relative flex items-center cursor-pointer hover:opacity-80 transition" aria-label="User profiles and settings">
              <img
                src="/assets/Avatar.svg"
                className="w-8 h-8 rounded-full object-cover"
                alt="Avatar"
              />
              <IconAssets name="chevron-down" className="w-4 h-4 ml-2 opacity-70" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end">
            <UserMenuContent user={auth.user} />
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}