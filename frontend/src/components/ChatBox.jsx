import React, { useState, useRef, useEffect } from "react";

export default function ChatBox({ resourceContext = null }) {
  const [messages, setMessages] = useState([
    { id: 1, sender: "llm", text: "Hi! Ask any question about your study materials." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const boxRef = useRef();

  useEffect(() => {
    if (boxRef.current) {
      boxRef.current.scrollTop = boxRef.current.scrollHeight;
    }
  }, [messages, loading]);

  async function send() {
    if (!input.trim()) return;

    const out = { id: Date.now(), sender: "student", text: input };
    setMessages(prev => [...prev, out]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: input, top_k: 3 }), // ✅ match rag.py schema
      });

      const data = await res.json();
      setMessages(prev => [
        ...prev,
        { id: Date.now() + 1, sender: "llm", text: data.answer || "No answer received." }
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        { id: Date.now() + 2, sender: "llm", text: "Error: Could not get answer." }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="neon-card p-4 rounded-2xl">
      <div className="flex items-center justify-between mb-3">
        <div className="font-semibold">AI Tutor</div>
        <div className="small-muted">
          Context: {resourceContext ? resourceContext.title : "Global"}
        </div>
      </div>

      <div
        ref={boxRef}
        className="h-56 overflow-auto p-2 space-y-3 bg-white/2 rounded mb-3"
      >
        {messages.map(m => (
          <div
            key={m.id}
            className={`max-w-[85%] ${
              m.sender === "student" ? "ml-auto text-right" : ""
            }`}
          >
            <div
              className={`${
                m.sender === "student" ? "chat-student" : "chat-llm"
              } inline-block px-3 py-2 rounded-xl`}
            >
              {m.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="max-w-[85%]">
            <div className="chat-llm inline-block px-3 py-2 rounded-xl opacity-70">
              AI Tutor is thinking...
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-3">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          className="flex-1 p-3 rounded-xl bg-transparent border border-white/10"
          placeholder="Ask a question..."
          onKeyDown={e => e.key === "Enter" && send()}
        />
        <button onClick={send} className="px-4 py-2 rounded-xl btn-neon">
          Send
        </button>
      </div>
    </div>
  );
}
