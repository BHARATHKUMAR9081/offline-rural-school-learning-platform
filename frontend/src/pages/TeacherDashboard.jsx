import React, { useState } from "react";
import Navbar from "../components/Navbar";
import ResourceUpload from "../components/ResourceUpload";
import ResourceGrid from "../components/ResourceGrid";
import { speakText } from "../utils/tts";

export default function TeacherDashboard(){
  const [resources, setResources] = useState([]);

  function handleUpload(res){
    setResources(prev=>[res, ...prev]);
  }
  function handleTTS(res){
    speakText(res.description || res.title, 'en-IN');
  }

  return (
    <div className="min-h-screen">
      <Navbar title="Teacher Dashboard" userRole="Teacher" />
      <div className="p-6 max-w-6xl mx-auto">
        <ResourceUpload uploaderRole="teacher" onUpload={handleUpload} />
        <div className="mt-6">
          <h2 className="text-xl font-semibold mb-3">My Uploaded Materials</h2>
          <ResourceGrid resources={resources} onTTS={handleTTS} onPlay={(r)=>window.open(r.url,'_blank')} />
        </div>
      </div>
    </div>
  );
}

