import React, { useState, useRef } from "react";
import axios from "axios";

export default function ResourceUpload({ uploaderRole = "admin", onUpload }) {
  const [type, setType] = useState("pdf");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [descr, setDescr] = useState("");
  const [fileMeta, setFileMeta] = useState(null);
  const fileRef = useRef();
  const [loading, setLoading] = useState(false);

  function handleFileChange(e) {
    const f = e.target.files[0];
    if (!f) return;
    setFileMeta(f);
    setUrl(""); // clear URL if file selected
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title) return alert("Please provide title");
    if (type === "pdf" && !fileMeta && !url) return alert("Provide a PDF file or URL");
    if (type === "video" && !fileMeta && !url) return alert("Provide a video file or URL");

    // If file is selected, upload to backend
    if (fileMeta) {
      const formData = new FormData();
      formData.append("files", fileMeta);
      formData.append("uploader_role", uploaderRole);
      formData.append("title", title);
      formData.append("description", descr);

      try {
        setLoading(true);
        const res = await axios.post("http://localhost:8000/upload_pdf", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        setLoading(false);
        console.log(res.data);
        alert("Upload successful: " + res.data.stored_files.join(", "));

        if (onUpload) {
          onUpload({
            id: Date.now(),
            title,
            type,
            fileName: fileMeta.name,
            size: fileMeta.size,
            url: URL.createObjectURL(fileMeta),
            description: descr,
            uploaderRole
          });
        }

        // Reset form
        setTitle(""); setDescr(""); setFileMeta(null);
        if (fileRef.current) fileRef.current.value = "";

      } catch (err) {
        setLoading(false);
        console.error(err);
        alert("Upload failed");
      }
    } else if (url) {
      // If URL is provided, just use it directly
      if (onUpload) {
        onUpload({
          id: Date.now(),
          title,
          type,
          url,
          fileName: null,
          size: null,
          description: descr,
          uploaderRole
        });
      }
      alert("Resource added via URL!");
      setTitle(""); setDescr(""); setUrl("");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="neon-card p-6 rounded-2xl">
      <div className="flex items-center gap-4 mb-4">
        <div className="px-3 py-2 rounded-lg bg-gradient-to-r from-[#7c3aed] to-[#06b6d4] w-14 h-14 flex items-center justify-center font-bold">+</div>
        <div>
          <div className="text-lg font-semibold">Upload Resource</div>
          <div className="small-muted">Choose PDF or Video — upload file or paste URL</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
        <input className="p-3 rounded-xl bg-transparent border border-white/10" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
        <select className="p-3 rounded-xl bg-transparent border border-white/10" value={type} onChange={e => setType(e.target.value)}>
          <option value="pdf">PDF (File)</option>
          <option value="video">Video (File / URL)</option>
        </select>
        <select className="p-3 rounded-xl bg-transparent border border-white/10">
          <option>Std 1</option>
          <option>Std 2</option>
          <option>Std 3</option>
          <option>Std 4</option>
          <option>Std 5</option>
          <option>Std 6</option>
          <option>Std 7</option>
          <option>Std 8</option>
          <option>Std 9</option>
          <option>Std 10</option>
          <option>Std 11</option>
          <option>Std 12</option>
        </select>
      </div>

      <textarea className="w-full p-3 rounded-xl bg-transparent border border-white/10 mb-3" placeholder="Short description" value={descr} onChange={e => setDescr(e.target.value)} />

      <div className="grid md:grid-cols-2 gap-3 items-center mb-3">
        <div className="p-3 rounded-xl border border-dashed border-white/8 bg-white/3 text-sm">
          <label className="cursor-pointer">
            <input ref={fileRef} className="hidden-file" type="file" accept={type === "pdf" ? "application/pdf" : "video/*"} onChange={handleFileChange} />
            <div className="text-sm">Choose file from your device</div>
            {fileMeta && <div className="mt-2 small-muted">Selected: {fileMeta.name} ({Math.round(fileMeta.size / 1024)} KB)</div>}
          </label>
        </div>

        <div className="p-3 rounded-xl border border-white/8 bg-white/3">
          <div className="small-muted mb-1">OR paste a public URL</div>
          <input className="w-full p-2 rounded-md bg-transparent border border-white/6" placeholder="https://..." value={url} onChange={e => setUrl(e.target.value)} />
        </div>
      </div>

      <div className="flex gap-3 justify-end">
        <button type="button" onClick={() => {
          setTitle(""); setUrl(""); setDescr(""); setFileMeta(null);
          if (fileRef.current) fileRef.current.value = "";
        }} className="px-4 py-2 rounded-xl btn-outline">Clear</button>
        <button type="submit" className="px-4 py-2 rounded-xl btn-neon" disabled={loading}>
          {loading ? "Uploading..." : "Upload Resource"}
        </button>
      </div>
    </form>
  );
}
