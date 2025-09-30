import React from "react";

export default function ResourceGrid({ resources = [], onPlay=null, onTTS=null }) {
  if(!resources.length) return <div className="small-muted mt-4">No resources yet.</div>;

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
      {resources.map(r=>(
        <div key={r.id} className="neon-card p-4 rounded-2xl">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-lg font-semibold">{r.title}</div>
              <div className="small-muted">{r.type.toUpperCase()} • {r.uploaderRole || '—'}</div>
            </div>
            <div className="text-xs px-2 py-1 rounded bg-white/5">{r.fileName ? 'File' : 'URL'}</div>
          </div>
          <p className="text-sm text-slate-200 mt-3">{r.description || "No description"}</p>

          <div className="mt-4 flex items-center gap-3">
            <a className="px-3 py-2 rounded-xl btn-outline" target="_blank" href={r.url} rel="noreferrer">Open</a>
            {r.type === "pdf" && <button className="px-3 py-2 rounded-xl btn-neon" onClick={()=>onTTS && onTTS(r)}>🔊 Listen</button>}
            {r.type === "video" && <button className="px-3 py-2 rounded-xl btn-neon" onClick={()=>onPlay && onPlay(r)}>▶ Play</button>}
          </div>
        </div>
      ))}
    </div>
  );
}
