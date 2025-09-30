import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/sidebar";
import ResourceUpload from "../components/ResourceUpload";
import { speakText } from "../utils/tts";

export default function AdminDashboard() {
  const [active, setActive] = useState("upload");
  const [resources, setResources] = useState([]);
  const [selected, setSelected] = useState([]); // selected files for delete
  const [teachers, setTeachers] = useState([
    { id: 1, name: "Mrs. Kaur", email: "kaur@example.com" },
    { id: 2, name: "Mr. Singh", email: "singh@example.com" },
  ]);
  const [students, setStudents] = useState([
    { id: 1, name: "Aman", class: 5 },
    { id: 2, name: "Preeti", class: 6 },
  ]);

  // Fetch PDFs from backend when switching to resources tab
  useEffect(() => {
    if (active === "resources") {
      fetch("http://localhost:8000/list_pdfs")
        .then((res) => res.json())
        .then((data) => {
          const stored = Object.keys(data.stored_pdfs || {}).map((file) => ({
            id: file,
            title: data.stored_pdfs[file].title,
            description: data.stored_pdfs[file].description,
            url: `/uploads/${file}`, // adjust if you serve static uploads differently
          }));
          setResources(stored);
        });
    }
  }, [active]);

  function handleUpload(res) {
    setResources((prev) => [res, ...prev]);
  }

  function handleTTS(res) {
    const text = res.description || res.title;
    speakText(text, "en-IN");
  }

  // ✅ Corrected Delete Function
  async function handleDelete() {
    if (selected.length === 0) return;

    try {
      const res = await fetch("http://localhost:8000/delete_pdfs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(selected), // <-- send plain array
      });

      const data = await res.json();

      // Update UI after deletion
      setResources((prev) => prev.filter((r) => !selected.includes(r.id)));
      setSelected([]);

      if (data.deleted_files.length > 0) {
        alert(`Deleted files: ${data.deleted_files.join(", ")}`);
      }
      if (data.not_found_files.length > 0) {
        alert(`Files not found: ${data.not_found_files.join(", ")}`);
      }
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Error deleting files. Check server logs.");
    }
  }

  const items = [
    { key: "upload", title: "Upload Resources", subtitle: "Add PDFs & videos" },
    { key: "resources", title: "All Resources", subtitle: "View everything" },
    { key: "manage", title: "Manage Users", subtitle: "Teachers & Students" },
  ];

  return (
    <div className="min-h-screen">
      <Navbar title="Admin Dashboard" userRole="Admin" />
      <div className="p-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-1">
          <Sidebar items={items} active={active} onSelect={setActive} />
        </div>

        <main className="lg:col-span-4 space-y-6">
          {active === "upload" && (
            <>
              <ResourceUpload uploaderRole="admin" onUpload={handleUpload} />
              <div className="neon-card p-4 rounded-2xl">
                <div className="font-semibold">Quick stats</div>
                <div className="mt-3 grid grid-cols-3 gap-3">
                  <div className="p-3 rounded bg-white/5 text-center">
                    Resources
                    <br />
                    <span className="font-bold">{resources.length}</span>
                  </div>
                  <div className="p-3 rounded bg-white/5 text-center">
                    Teachers
                    <br />
                    <span className="font-bold">{teachers.length}</span>
                  </div>
                  <div className="p-3 rounded bg-white/5 text-center">
                    Students
                    <br />
                    <span className="font-bold">{students.length}</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {active === "resources" && (
            <div>
              <h2 className="text-xl font-semibold mb-3 flex justify-between items-center">
                All Uploaded Resources
                {selected.length > 0 && (
                  <button
                    onClick={handleDelete}
                    className="btn-neon px-4 py-2 rounded"
                  >
                    Delete Selected ({selected.length})
                  </button>
                )}
              </h2>

              <ul className="space-y-3">
                {resources.map((res) => (
                  <li
                    key={res.id}
                    className={`flex items-center justify-between p-3 rounded bg-white/5 ${
                      selected.includes(res.id) ? "ring-2 ring-red-500" : ""
                    }`}
                  >
                    <div>
                      <div className="font-medium">{res.title}</div>
                      <div className="small-muted">{res.description}</div>
                    </div>
                    <div className="flex gap-2 items-center">
                      <input
                        type="checkbox"
                        checked={selected.includes(res.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelected((prev) => [...prev, res.id]);
                          } else {
                            setSelected((prev) =>
                              prev.filter((id) => id !== res.id)
                            );
                          }
                        }}
                      />
                      <button
                        className="btn-outline px-3 py-1 rounded"
                        onClick={() => handleTTS(res)}
                      >
                        Speak
                      </button>
                      <button
                        className="btn-neon px-3 py-1 rounded"
                        onClick={() => window.open(res.url, "_blank")}
                      >
                        Open
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {active === "manage" && (
            <div className="grid md:grid-cols-2 gap-4">
              {/* Teachers */}
              <div className="neon-card p-4 rounded-2xl">
                <div className="font-semibold mb-2">Teachers</div>
                <ul className="space-y-2">
                  {teachers.map((t) => (
                    <li
                      key={t.id}
                      className="flex justify-between items-center bg-white/3 p-2 rounded"
                    >
                      <div>
                        <div className="font-medium">{t.name}</div>
                        <div className="small-muted">{t.email}</div>
                      </div>
                      <div className="flex gap-2">
                        <button className="btn-outline px-3 py-1 rounded">
                          Edit
                        </button>
                        <button className="btn-neon px-3 py-1 rounded">
                          Remove
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Students */}
              <div className="neon-card p-4 rounded-2xl">
                <div className="font-semibold mb-2">Students</div>
                <ul className="space-y-2">
                  {students.map((s) => (
                    <li
                      key={s.id}
                      className="flex justify-between items-center bg-white/3 p-2 rounded"
                    >
                      <div>
                        <div className="font-medium">{s.name}</div>
                        <div className="small-muted">Class {s.class}</div>
                      </div>
                      <div className="flex gap-2">
                        <button className="btn-outline px-3 py-1 rounded">
                          Edit
                        </button>
                        <button className="btn-neon px-3 py-1 rounded">
                          Remove
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
