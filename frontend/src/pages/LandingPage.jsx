import React from "react";
import { useNavigate } from "react-router-dom";

export default function LandingPage(){
  const nav = useNavigate();
  const roles = [
    { key:'admin', title:'Admin Login', subtitle:'Manage users & curriculum' },
    { key:'teacher', title:'Teacher Login', subtitle:'Upload lessons & videos' },
    { key:'student', title:'Student Login', subtitle:'Learn & ask questions' }
  ];

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="max-w-6xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div>
          <h1 className="text-5xl font-extrabold leading-tight text-white drop-shadow-lg">Rural School Learning — <span className="text-[#06b6d4]">Accessible</span> • <span className="text-[#ec4899]">Multilingual</span> • <span className="text-[#7c3aed]">Offline-ready</span></h1>
          <p className="small-muted mt-4">Presenting an attractive, neon-styled UI for syllabus & multimedia resources. Choose your role to continue.</p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {roles.map(r=>(
              <div key={r.key} onClick={()=>nav(`/login/${r.key}`)} className="neon-card p-6 rounded-2xl cursor-pointer hover:scale-105">
                <div className="text-lg font-semibold">{r.title}</div>
                <div className="small-muted mt-1">{r.subtitle}</div>
              </div>
            ))}
          </div>
        </div>

        <div>
          {/* Mock preview card to impress judges */}
          <div className="neon-card p-6 rounded-2xl">
            <div className="text-sm small-muted">Preview</div>
            <div className="mt-4">
              <div className="bg-gradient-to-r from-[#7c3aed] to-[#ec4899] p-4 rounded-xl text-white font-semibold">Sample Resource: Mathematics</div>
              <p className="small-muted mt-3">Click a role to explore the full UI: uploads, chat, TTS and resource viewer.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
