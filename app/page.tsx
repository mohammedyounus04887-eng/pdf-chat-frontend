"use client";

import { useState } from "react";

type Message = {
  role: "user" | "bot";
  text: string;
};

export default function Home() {

  const [file, setFile] = useState<File | null>(null);

  const [question, setQuestion] = useState("");

  const [chat, setChat] = useState<Message[]>([]);

  const [loading, setLoading] = useState(false);

  const API = process.env.NEXT_PUBLIC_API_URL;
  // =========================
  // UPLOAD
  // =========================
  const uploadPDF = async () => {

    if (!file) {
      alert("Select PDF");
      return;
    }

    const formData = new FormData();

    formData.append("file", file);

    const res = await fetch(
      `${API}/upload`,
      {
        method: "POST",
        body: formData,
      }
    );

    const data = await res.json();

    alert(data.message);
  };

  // =========================
  // ASK
  // =========================
  const askQuestion = async () => {

    if (!question.trim()) return;

    const currentQuestion = question;

    setChat((prev) => [
      ...prev,
      {
        role: "user",
        text: currentQuestion,
      },
    ]);

    setQuestion("");

    setLoading(true);

    const res = await fetch(
      `${API}/ask`,
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify({
          question: currentQuestion,
        }),
      }
    );

    const data = await res.json();

    setChat((prev) => [
      ...prev,
      {
        role: "bot",
        text: data.answer,
      },
    ]);

    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-black via-zinc-900 to-blue-950 text-white flex items-center justify-center p-6">

      <div className="w-full max-w-5xl bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 shadow-2xl">

        <h1 className="text-5xl font-bold text-center mb-3">
          Document AI 🚀
        </h1>

        <p className="text-center text-zinc-300 mb-6">
          Chat with your PDFs instantly
        </p>

        {/* Upload */}
        <div className="flex gap-4 mb-6">

          <input
            type="file"
            accept=".pdf"
            onChange={(e) =>
              setFile(
                e.target.files?.[0] || null
              )
            }
            className="flex-1 bg-black/30 p-3 rounded-xl border border-zinc-700"
          />

          <button
            onClick={uploadPDF}
            className="bg-blue-600 hover:bg-blue-700 px-6 rounded-xl"
          >
            Upload
          </button>

        </div>

        {/* Chat */}
        <div className="h-[500px] overflow-y-auto bg-black/20 rounded-2xl p-4 space-y-4">

          {chat.length === 0 && (
            <div className="text-center text-zinc-400 mt-10">
              Ask questions from your PDF
            </div>
          )}

          {chat.map((msg, index) => (

            <div
              key={index}
              className={`flex ${
                msg.role === "user"
                  ? "justify-end"
                  : "justify-start"
              }`}
            >

              <div
                className={`max-w-[80%] px-4 py-3 rounded-2xl whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "bg-blue-600"
                    : "bg-white/10"
                }`}
              >
                {msg.text}
              </div>

            </div>
          ))}

          {loading && (
            <div className="text-zinc-300">
              Thinking...
            </div>
          )}

        </div>

        {/* Input */}
        <div className="flex gap-3 mt-6">

          <input
            value={question}
            onChange={(e) =>
              setQuestion(e.target.value)
            }
            placeholder="Ask something..."
            className="flex-1 bg-black/30 border border-zinc-700 rounded-xl p-4 outline-none"
          />

          <button
            onClick={askQuestion}
            className="bg-green-600 hover:bg-green-700 px-6 rounded-xl"
          >
            Send
          </button>

        </div>

      </div>

    </main>
  );
}