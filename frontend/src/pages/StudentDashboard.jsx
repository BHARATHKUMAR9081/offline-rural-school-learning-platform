import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import ResourceGrid from "../components/ResourceGrid";
import ChatBox from "../components/ChatBox";
import { speakText } from "../utils/tts";

export default function StudentDashboard(){
  const [resources, setResources] = useState([]);
  const [ttsLang, setTtsLang] = useState('en-IN');

  // ✅ Fetch resources from backend
  useEffect(() => {
    async function fetchResources() {
      try {
        const res = await fetch("http://localhost:8000/list_pdfs"); // backend endpoint
        const data = await res.json();

        // Transform ChromaDB response into array for ResourceGrid
        const resourceList = [];
        for (const fileName in data.stored_pdfs) {
          const pdf = data.stored_pdfs[fileName];
          resourceList.push({
            id: fileName,
            title: pdf.title || fileName,
            type: "pdf",
            url: `http://localhost:8000/uploads/${fileName}`, // adjust if your backend serves files
            description: pdf.description || "",
            uploaderRole: pdf.uploader_role
          });
        }

        setResources(resourceList);
      } catch (err) {
        console.error("Failed to fetch resources:", err);
      }
    }

    fetchResources();
  }, []);

  function handleTTS(res){
    speakText(res.description || res.title, ttsLang);
  }

  return (
    <div className="min-h-screen">
      <Navbar title="Student Dashboard" userRole="Student" />
      <div className="p-6 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2">
          <div className="neon-card p-4 rounded-2xl">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Available Resources</h2>
              <div className="small-muted">Browse and listen</div>
            </div>

            <ResourceGrid 
              resources={resources} 
              onTTS={handleTTS} 
              onPlay={(r)=>window.open(r.url,'_blank')} 
            />
          </div>

          <div className="mt-6 neon-card p-4 rounded-2xl">
            <h3 className="font-semibold mb-2">Chat with AI Tutor</h3>
            <ChatBox resourceContext={null} />
          </div>
        </section>

        <aside>
          <div className="neon-card p-4 rounded-2xl">
            <div className="font-semibold mb-2">Text-to-Speech</div>
            <div className="small-muted mb-2">Choose voice / language</div>
            <select className="w-full p-2 rounded mb-3 bg-transparent border border-white/10" value={ttsLang} onChange={e=>setTtsLang(e.target.value)}>
              <option value="en-IN">English (India)</option>
              <option value="en-US">English (US)</option>
              <option value="pa-IN">Punjabi (India) - if available</option>
              <option value="hi-IN">Hindi (India)</option>
            </select>
            <div className="small-muted">Sample quick actions</div>
            <div className="mt-3 flex gap-2">
              <button className="btn-neon px-3 py-2 rounded" onClick={()=>speakText("Welcome to the rural school learning portal", ttsLang)}>Play Demo</button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
