import React from "react";
import { useParams, useNavigate } from "react-router-dom";

export default function Login(){
  const { role } = useParams();
  const nav = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md neon-card p-8 rounded-2xl">
        <h2 className="text-2xl font-bold mb-2 text-white">{role?.toUpperCase()} LOGIN</h2>
        <p className="small-muted mb-6">Use any demo credentials — for the real app connect this to your backend auth.</p>

        <form onSubmit={(e)=>{ e.preventDefault(); nav(`/${role}`); }} className="space-y-4">
          <input name="username" className="w-full p-3 rounded-xl bg-transparent border border-white/10" placeholder="Username" />
          <input name="password" type="password" className="w-full p-3 rounded-xl bg-transparent border border-white/10" placeholder="Password" />
          <div className="flex justify-between items-center">
            <div className="small-muted">Forgot password?</div>
            <button className="btn-neon px-6 py-2 rounded-xl">Login</button>
          </div>
        </form>
      </div>
    </div>
  );
}
