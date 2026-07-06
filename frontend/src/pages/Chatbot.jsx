import { useEffect, useRef, useState } from "react";
import API from "../services/api";

function Chatbot() {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello! I am Nexora Health AI. I can help you book appointments, find doctors, and understand basic health questions.",
      time: "Now",
    },
  ]);

  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [chatSession, setChatSession] = useState({});
  const chatEndRef = useRef(null);

  const quickActions = [
    "Book Appointment",
    "Find Doctor",
    "Check Symptoms",
    "Medicine Info",
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const sendMessage = async (e, quickText = null) => {
    if (e) e.preventDefault();

    const finalMessage = quickText || input;
    if (!finalMessage.trim()) return;

    setMessages((prev) => [
      ...prev,
      { sender: "user", text: finalMessage, time: "Now" },
    ]);

    setInput("");
    setTyping(true);

    try {
      const response = await API.post("/chatbot/", {
         message: finalMessage,
         session: chatSession,
      });

      setChatSession(response.data.session || {});
      console.log("Chat Session:", response.data.session);

      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: response.data.reply, time: "Now" },
      ]);
    } catch (error) {
      console.error("Chatbot Error:", error.response?.data || error.message);

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "Sorry, chatbot service is not available right now.",
          time: "Now",
        },
      ]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
        <aside className="hidden lg:block bg-white rounded-3xl shadow p-5">
          <button className="w-full bg-blue-700 text-white py-3 rounded-2xl font-bold">
            + New Chat
          </button>

          <div className="mt-6">
            <p className="text-xs font-bold text-slate-400 uppercase">Today</p>

            <div className="mt-3 space-y-2">
              <div className="p-3 rounded-xl bg-blue-50 text-blue-700 font-semibold">
                Book Appointment
              </div>
              <div className="p-3 rounded-xl hover:bg-slate-100">
                Find Specialist
              </div>
              <div className="p-3 rounded-xl hover:bg-slate-100">
                Medicine Question
              </div>
            </div>
          </div>
        </aside>

        <main className="bg-white rounded-3xl shadow overflow-hidden">
          <div className="bg-gradient-to-r from-blue-700 to-indigo-700 text-white p-6">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-white/20 flex items-center justify-center text-2xl">
                🤖
              </div>

              <div>
                <h1 className="text-3xl font-bold">Nexora Health AI</h1>
                <p className="text-blue-100">
                  Online • Healthcare appointment assistant
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 border-b bg-slate-50">
            <p className="font-semibold text-slate-700 mb-4">
              How can I help you today?
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {quickActions.map((action) => (
                <button
                  key={action}
                  onClick={() => sendMessage(null, action)}
                  className="bg-white border rounded-2xl p-4 text-left hover:border-blue-400 hover:bg-blue-50 transition"
                >
                  <p className="font-bold text-slate-800">{action}</p>
                  <p className="text-xs text-slate-500 mt-1">Tap to start</p>
                </button>
              ))}
            </div>
          </div>

          <div className="h-[520px] overflow-y-auto p-6 space-y-5 bg-slate-50">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${
                  message.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {message.sender === "bot" && (
                  <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                    🤖
                  </div>
                )}

                <div
                  className={`max-w-[75%] rounded-2xl px-5 py-3 shadow-sm ${
                    message.sender === "user"
                      ? "bg-blue-700 text-white"
                      : "bg-white text-slate-800 border"
                  }`}
                >
                  <p>{message.text}</p>
                  <p
                    className={`text-xs mt-2 ${
                      message.sender === "user"
                        ? "text-blue-100"
                        : "text-slate-400"
                    }`}
                  >
                    {message.time}
                  </p>
                </div>

                {message.sender === "user" && (
                  <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center">
                    👤
                  </div>
                )}
              </div>
            ))}

            {typing && (
              <div className="flex gap-3">
                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                  🤖
                </div>
                <div className="bg-white border rounded-2xl px-5 py-3 shadow-sm">
                  AI is typing...
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          <form onSubmit={sendMessage} className="p-5 bg-white border-t flex gap-3">
            <button type="button" className="border px-4 rounded-xl hover:bg-slate-100">
              📎
            </button>

            <button type="button" className="border px-4 rounded-xl hover:bg-slate-100">
              🎤
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe your symptoms or ask for appointment..."
              className="flex-1 border rounded-xl px-4 py-3"
            />

            <button
              type="submit"
              className="bg-blue-700 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-800"
            >
              Send
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}

export default Chatbot;