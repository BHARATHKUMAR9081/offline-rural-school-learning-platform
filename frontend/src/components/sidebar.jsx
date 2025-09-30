import React from "react";

export default function Sidebar({ items = [], active, onSelect }) {
  return (
    <aside className="w-64 pr-6">
      <div className="space-y-3">
        {items.map(i => (
          <div key={i.key}
            onClick={()=>onSelect(i.key)}
            className={`neon-card p-4 rounded-xl cursor-pointer ${active===i.key ? "border-l-4 border-indigo-400" : ""}`}>
            <div className="text-sm font-semibold">{i.title}</div>
            <div className="small-muted">{i.subtitle}</div>
          </div>
        ))}
      </div>
    </aside>
  );
}
