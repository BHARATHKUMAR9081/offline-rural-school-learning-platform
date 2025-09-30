import React from "react";

export default function Navbar({ title = "Rural School Portal", userRole=null }) {
  return (
    <header className="w-full py-4 px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#ec4899] shadow-lg flex items-center justify-center font-bold">RS</div>
        <div>
          <div className="text-white font-semibold">{title}</div>
          <div className="small-muted">{userRole ? userRole.toUpperCase() : "Guest"}</div>
        </div>
      </div>
      <nav className="flex items-center gap-3">
        <button className="px-3 py-2 rounded-md btn-outline">Help</button>
        <button className="px-3 py-2 rounded-md btn-outline">Settings</button>
        <button className="px-3 py-2 rounded-md btn-neon">Sign Out</button>
      </nav>
    </header>
  );
}

