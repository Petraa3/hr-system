import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { MessageCircle, Send, X } from "lucide-react";
import { askChatbot } from "../services/chatbotApi";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  async function send(e) {
    e.preventDefault();
    const question = input.trim();
    if (!question || loading) return;
    setInput("");
    setMessages((m) => [...m, { from: "user", text: question }]);
    setLoading(true);
    try {
      const data = await askChatbot(question);
      setMessages((m) => [...m, { from: "bot", text: data.answer, sources: data.sources }]);
    } catch (err) {
      setMessages((m) => [...m, { from: "bot", text: err.message }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-3 flex h-[28rem] w-[22rem] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
          <div className="bg-neutral-900 px-5 py-3 text-sm font-semibold text-white">
            Asisten Chandari Heaven
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {!messages.length && (
              <p className="w-fit max-w-[85%] rounded-2xl bg-neutral-100 px-3.5 py-2 text-neutral-900">
                Halo! 👋 Ada yang bisa saya bantu? Anda bisa bertanya soal jam kerja, cuti,
                gaji, atau peraturan perusahaan.
              </p>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-2xl px-3.5 py-2 break-words ${
                  m.from === "user"
                    ? "ml-auto bg-neutral-900 text-white"
                    : "bg-neutral-100 text-neutral-900 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 [&_p]:my-1"
                }`}
              >
                <ReactMarkdown>{m.text}</ReactMarkdown>
                {m.sources?.length > 0 && (
                  <p className="text-[11px] text-neutral-500">Sumber: {m.sources.join(", ")}</p>
                )}
              </div>
            ))}
            {loading && <p className="text-neutral-500">Sedang mencari jawaban...</p>}
            <div ref={endRef} />
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-neutral-200 p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tulis pertanyaan..."
              maxLength={500}
              className="min-w-0 flex-1 rounded-full bg-neutral-100 px-4 py-2 text-sm focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              aria-label="Kirim"
              className="rounded-full bg-neutral-900 p-2.5 text-white disabled:opacity-40 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Chatbot"
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-neutral-900 text-white shadow-xl cursor-pointer"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  );
}