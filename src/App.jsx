
import React, { useEffect, useRef, useState } from "react";
import {
  MessageSquare,
  Image as ImageIcon,
  Plus,
  Send,
  Sparkles,
  Download,
  Trash2,
  Bot,
  User,
  Loader2,
  Copy,
  Check,
  WandSparkles,
  PanelLeftClose,
  PanelLeftOpen,
  AlertCircle,
  Clapperboard
} from "lucide-react";

import VideoStudio from "./VideoStudio";
import "./index.css";

const starterMessage = {
  role: "assistant",
  content: "Hello! I'm Nexora AI. How can I help you today?"
};

function ThreeBackdrop() {
  return (
    <div className="nexora-background">
      <div className="nexora-orb orb-one" />
      <div className="nexora-orb orb-two" />
      <div className="nexora-grid" />
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState("chat");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [messages, setMessages] = useState([starterMessage]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [imagePrompt, setImagePrompt] = useState("");
  const [imageStyle, setImageStyle] = useState("Cinematic realistic");
  const [generatedImage, setGeneratedImage] = useState("");
  const [imageLoading, setImageLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(-1);

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("nexora-chat-history");
      if (saved) setChatHistory(JSON.parse(saved));
    } catch {
      setChatHistory([]);
    }
  }, []);

  function saveHistory(updated) {
    setChatHistory(updated);
    try {
      localStorage.setItem("nexora-chat-history", JSON.stringify(updated));
    } catch {
      console.warn("Could not save chat history.");
    }
  }

  function newChat() {
    if (messages.length > 1) {
      const item = {
        id: Date.now(),
        title:
          messages.find(m => m.role === "user")?.content?.slice(0, 35) ||
          "New conversation",
        messages
      };
      saveHistory([item, ...chatHistory].slice(0, 30));
    }

    setMessages([starterMessage]);
    setInput("");
    setError("");
    setActiveTab("chat");
  }

  function openChat(item) {
    setMessages(item.messages || [starterMessage]);
    setActiveTab("chat");
    setError("");
  }

  async function sendMessage() {
    const text = input.trim();
    if (!text || loading) return;

    const updatedMessages = [
      ...messages,
      { role: "user", content: text }
    ];

    setMessages(updatedMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages
            .filter(m => m.role === "user" || m.role === "assistant")
            .map(m => ({ role: m.role, content: m.content }))
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.message || "AI request failed."
        );
      }

      const answer =
        data.reply ||
        data.response ||
        data.message ||
        data.content ||
        data.choices?.[0]?.message?.content;

      if (!answer) {
        throw new Error(
          "AI returned an empty response. Check your chat API."
        );
      }

      setMessages(prev => [
        ...prev,
        { role: "assistant", content: answer }
      ]);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  async function generateImage() {
    const prompt = imagePrompt.trim();
    if (!prompt || imageLoading) return;

    setImageLoading(true);
    setError("");
    setGeneratedImage("");

    try {
      const response = await fetch("/api/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `${prompt}. Visual style: ${imageStyle}. High quality, detailed composition.`
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.image) {
        throw new Error(
          data.error || data.details || "Image generation failed."
        );
      }

      setGeneratedImage(data.image);
    } catch (err) {
      setError(err.message || "Image generation failed.");
    } finally {
      setImageLoading(false);
    }
  }

  async function copyMessage(text, index) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(index);
      setTimeout(() => setCopied(-1), 1500);
    } catch {
      setError("Copy failed. Please select the text manually.");
    }
  }

  function deleteHistory(id) {
    saveHistory(chatHistory.filter(item => item.id !== id));
  }

  return (
    <div className="nexora-app">
      <ThreeBackdrop />

      <style>{`
        * { box-sizing: border-box; }
        body {
          margin: 0;
          background: #08090c;
          color: #f5f2eb;
          font-family: Inter, Arial, sans-serif;
        }
        button, textarea, select { font: inherit; }
        button { cursor: pointer; }

        .nexora-app {
          min-height: 100vh;
          display: flex;
          position: relative;
          overflow: hidden;
          background: #08090c;
        }
        .nexora-background {
          position: fixed;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
          z-index: 0;
          background: radial-gradient(ellipse at 65% 20%, #17130d 0%, transparent 48%), #08090c;
        }
        .nexora-orb {
          position: absolute;
          width: 420px;
          height: 420px;
          border-radius: 50%;
          filter: blur(100px);
          opacity: .13;
          animation: float 12s ease-in-out infinite alternate;
        }
        .orb-one { background: #d5a64b; top: -180px; right: 5%; }
        .orb-two {
          background: #80602d;
          bottom: -230px;
          left: 25%;
          animation-delay: -5s;
        }
        .nexora-grid {
          position: absolute;
          inset: 0;
          opacity: .12;
          background-image:
            linear-gradient(#b9954b12 1px, transparent 1px),
            linear-gradient(90deg, #b9954b12 1px, transparent 1px);
          background-size: 55px 55px;
          mask-image: linear-gradient(to bottom, black, transparent 85%);
        }
        @keyframes float {
          from { transform: translate(0,0) scale(1); }
          to { transform: translate(35px,45px) scale(1.15); }
        }

        .nexora-sidebar {
          width: 270px;
          flex-shrink: 0;
          min-height: 100vh;
          padding: 22px 15px;
          background: #0c0d10ed;
          border-right: 1px solid #ffffff12;
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          transition: width .25s;
        }
        .nexora-sidebar.closed {
          width: 0;
          padding: 0;
          overflow: hidden;
          border: 0;
        }
        .brand {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 5px 9px 28px;
        }
        .brand-icon {
          width: 38px;
          height: 38px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          background: linear-gradient(135deg,#f1d18a,#a7782c);
          color: #17120a;
          box-shadow: 0 0 25px #d2a44b35;
        }
        .brand-name {
          font-size: 19px;
          font-weight: 800;
          letter-spacing: 2px;
        }
        .brand-name span { color: #d8b36c; }

        .side-button {
          width: 100%;
          padding: 12px 13px;
          display: flex;
          gap: 11px;
          align-items: center;
          border: 1px solid #ffffff15;
          border-radius: 11px;
          background: #ffffff08;
          color: #e8e3d8;
          margin-bottom: 9px;
          text-align: left;
          transition: .2s;
        }
        .side-button:hover, .side-button.active {
          background: #d2a44b18;
          border-color: #c49b5055;
          color: #f1cb7a;
        }
        .side-heading {
          color: #77736b;
          font-size: 10px;
          letter-spacing: 1.7px;
          font-weight: 700;
          padding: 26px 10px 12px;
        }
        .history-item {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #aaa69e;
          padding: 10px;
          border-radius: 9px;
          font-size: 12px;
          cursor: pointer;
        }
        .history-item:hover {
          background: #ffffff0c;
          color: white;
        }
        .history-title {
          flex: 1;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
        .delete-history {
          border: 0;
          color: #777;
          background: transparent;
          padding: 3px;
        }
        .delete-history:hover { color: #ff7777; }
        .sidebar-bottom {
          margin-top: auto;
          padding: 14px 10px 0;
          border-top: 1px solid #ffffff12;
          color: #77736b;
          font-size: 11px;
        }

        .main-area {
          flex: 1;
          min-width: 0;
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }
        .topbar {
          height: 68px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 25px;
          border-bottom: 1px solid #ffffff10;
          background: #090a0d75;
          backdrop-filter: blur(18px);
        }
        .top-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .icon-button {
          background: transparent;
          border: 1px solid #ffffff18;
          color: #c9c3b8;
          width: 37px;
          height: 37px;
          border-radius: 10px;
          display: grid;
          place-items: center;
        }
        .icon-button:hover {
          color: #eac77f;
          border-color: #c49b5066;
        }
        .top-label { color: #d7d0c3; font-size: 13px; }
        .status {
          font-size: 11px;
          color: #c5a45f;
          border: 1px solid #c5a45f40;
          background: #c5a45f10;
          border-radius: 20px;
          padding: 7px 11px;
        }
        .content {
          width: 100%;
          max-width: 1000px;
          margin: 0 auto;
          padding: 35px 25px 25px;
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .welcome {
          text-align: center;
          margin: 8vh auto 35px;
          max-width: 650px;
        }
        .eyebrow {
          color: #d3ad65;
          font-size: 11px;
          letter-spacing: 3px;
          font-weight: 700;
        }
        .welcome h1 {
          font-size: clamp(32px,5vw,52px);
          margin: 18px 0 12px;
          line-height: 1.12;
          letter-spacing: -1.8px;
        }
        .gold-text {
          background: linear-gradient(100deg,#f5dda5,#c29342);
          -webkit-background-clip: text;
          color: transparent;
        }
        .welcome p {
          color: #96928a;
          line-height: 1.7;
          font-size: 14px;
        }
        .suggestions {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 10px;
          margin-top: 28px;
          text-align: left;
        }
        .suggestion {
          background: #ffffff08;
          border: 1px solid #ffffff13;
          color: #d2ccc0;
          padding: 14px;
          border-radius: 12px;
          font-size: 12px;
          text-align: left;
        }
        .suggestion:hover {
          border-color: #c9a45d77;
          background: #c9a45d0c;
        }

        .messages {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 22px;
          padding-bottom: 25px;
        }
        .message {
          display: flex;
          gap: 12px;
          max-width: 850px;
          width: 100%;
          margin: 0 auto;
        }
        .avatar {
          width: 33px;
          height: 33px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 10px;
          color: #16120a;
          background: linear-gradient(135deg,#e8cb8c,#a67c36);
        }
        .avatar.user-avatar {
          background: #25262b;
          color: #e8e2d6;
        }
        .message-body { flex: 1; min-width: 0; }
        .message-name {
          color: #c6a361;
          font-size: 11px;
          font-weight: 700;
          margin: 2px 0 9px;
        }
        .message-text {
          color: #e1ddd5;
          font-size: 14px;
          line-height: 1.8;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }
        .message-actions { margin-top: 8px; }
        .copy-button {
          background: transparent;
          border: 0;
          color: #777;
          font-size: 11px;
          display: flex;
          gap: 5px;
          align-items: center;
          padding: 5px 0;
        }
        .copy-button:hover { color: #e2c17e; }

        .composer-wrap {
          position: sticky;
          bottom: 0;
          padding: 12px 0 8px;
          background: linear-gradient(transparent,#090a0d 25%);
        }
        .composer {
          max-width: 850px;
          margin: auto;
          border: 1px solid #c2a05b55;
          background: #111216ed;
          border-radius: 16px;
          padding: 10px 12px;
          box-shadow: 0 10px 45px #0008;
        }
        .composer textarea {
          width: 100%;
          resize: none;
          border: 0;
          outline: 0;
          color: #f1eee7;
          background: transparent;
          padding: 8px 5px;
          min-height: 48px;
          max-height: 150px;
          font-size: 14px;
        }
        .composer textarea::placeholder { color: #77736b; }
        .composer-bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .composer-hint { color: #77736b; font-size: 10px; }
        .send-button, .primary-button {
          border: 0;
          border-radius: 10px;
          background: linear-gradient(135deg,#efd18e,#b98a3b);
          color: #17120a;
          font-weight: 800;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
        }
        .send-button:disabled, .primary-button:disabled {
          opacity: .45;
          cursor: not-allowed;
        }
        .error-box {
          max-width: 850px;
          margin: 12px auto;
          width: 100%;
          border: 1px solid #a94a4a55;
          background: #a32f2f15;
          color: #ffaaaa;
          border-radius: 10px;
          padding: 11px 13px;
          font-size: 12px;
          display: flex;
          gap: 8px;
        }

        .studio-header { margin: 20px 0 30px; }
        .studio-header h1 { font-size: 34px; margin: 12px 0; }
        .studio-header p { color: #96928a; font-size: 13px; }
        .studio-card {
          max-width: 760px;
          width: 100%;
          margin: 0 auto;
          border: 1px solid #ffffff16;
          background: #111216cc;
          border-radius: 18px;
          padding: 24px;
          box-shadow: 0 15px 60px #0005;
        }
        .field-label {
          display: block;
          font-size: 12px;
          color: #d4cfc5;
          margin: 15px 0 9px;
          font-weight: 700;
        }
        .studio-card textarea, .studio-card select {
          width: 100%;
          border: 1px solid #ffffff1b;
          background: #090a0d;
          color: #f1eee7;
          border-radius: 11px;
          padding: 13px;
          outline: none;
        }
        .studio-card textarea {
          min-height: 115px;
          resize: vertical;
        }
        .studio-card textarea:focus, .studio-card select:focus {
          border-color: #c9a45d;
        }
        .studio-card .primary-button {
          width: 100%;
          justify-content: center;
          margin-top: 18px;
          padding: 14px;
        }
        .image-preview {
          margin-top: 25px;
          border-radius: 13px;
          overflow: hidden;
          border: 1px solid #ffffff20;
          background: #08090c;
        }
        .image-preview img {
          display: block;
          width: 100%;
          height: auto;
        }
        .download-row {
          padding: 12px;
          display: flex;
          justify-content: flex-end;
        }
        .download-link {
          text-decoration: none;
          color: #eac77f;
          font-size: 12px;
          display: flex;
          gap: 7px;
          align-items: center;
        }
        .empty-preview {
          min-height: 180px;
          border: 1px dashed #ffffff20;
          border-radius: 13px;
          display: grid;
          place-items: center;
          color: #77736b;
          margin-top: 22px;
          text-align: center;
          font-size: 12px;
          padding: 25px;
        }
        .footer-note {
          color: #66625c;
          text-align: center;
          font-size: 10px;
          padding: 12px 0;
        }

        @media(max-width:700px) {
          .nexora-sidebar {
            position: fixed;
            left: 0;
            top: 0;
            bottom: 0;
            z-index: 10;
            box-shadow: 20px 0 60px #0009;
          }
          .nexora-sidebar.closed { width: 0; }
          .topbar { padding: 0 14px; }
          .content { padding: 22px 14px; }
          .welcome { margin-top: 7vh; }
          .suggestions { grid-template-columns: 1fr; }
          .studio-card { padding: 17px; }
          .studio-header h1 { font-size: 28px; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <aside className={`nexora-sidebar ${sidebarOpen ? "" : "closed"}`}>
        <div className="brand">
          <div className="brand-icon">
            <Sparkles size={21} />
          </div>
          <div className="brand-name">
            NEXORA<span> AI</span>
          </div>
        </div>

        <button
          className={`side-button ${activeTab === "chat" ? "active" : ""}`}
          onClick={() => setActiveTab("chat")}
        >
          <MessageSquare size={17} /> Chat AI
        </button>

        <button
          className={`side-button ${activeTab === "image" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("image");
            setError("");
          }}
        >
          <ImageIcon size={17} /> Image Studio
        </button>

        <button
          className={`side-button ${activeTab === "video" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("video");
            setError("");
          }}
        >
          <Clapperboard size={17} /> 3D Video Studio
        </button>

        <button className="side-button" onClick={newChat}>
          <Plus size={17} /> New chat
        </button>

        <div className="side-heading">RECENT CONVERSATIONS</div>

        {chatHistory.map(item => (
          <div className="history-item" key={item.id}>
            <span
              className="history-title"
              onClick={() => openChat(item)}
            >
              {item.title}
            </span>
            <button
              className="delete-history"
              onClick={() => deleteHistory(item.id)}
              aria-label="Delete conversation"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}

        {chatHistory.length === 0 && (
          <div style={{ color: "#68645d", fontSize: 11, padding: 10 }}>
            Your conversations will appear here.
          </div>
        )}

        <div className="sidebar-bottom">
          NEXORA AI · Your creative workspace
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="top-left">
            <button
              className="icon-button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar"
            >
              {sidebarOpen
                ? <PanelLeftClose size={18} />
                : <PanelLeftOpen size={18} />}
            </button>

            <span className="top-label">
              {activeTab === "chat"
                ? "AI Assistant"
                : activeTab === "image"
                ? "AI Image Studio"
                : "3D Video Studio"}
            </span>
          </div>

          <span className="status">
            <Sparkles
              size={11}
              style={{ display: "inline", marginRight: 5 }}
            />
            AI WORKSPACE
          </span>
        </header>

        {activeTab === "video" ? (
          <VideoStudio />
        ) : activeTab === "chat" ? (
          <section className="content">
            {messages.length === 1 ? (
              <div className="welcome">
                <div className="eyebrow">WELCOME TO NEXORA</div>
                <h1>
                  Ideas become <span className="gold-text">reality.</span>
                </h1>
                <p>
                  Your AI workspace for thinking, creating, learning and
                  building something extraordinary.
                </p>

                <div className="suggestions">
                  {[
                    "Explain a difficult topic in simple words.",
                    "Write a viral 30-second video script.",
                    "Help me build a professional website.",
                    "Give me creative business ideas."
                  ].map((suggestion, i) => (
                    <button
                      className="suggestion"
                      key={i}
                      onClick={() => setInput(suggestion)}
                    >
                      <Sparkles
                        size={13}
                        style={{ color: "#d2ad67", marginRight: 7 }}
                      />
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="messages">
                {messages.slice(1).map((message, index) => (
                  <div className="message" key={index}>
                    <div
                      className={`avatar ${
                        message.role === "user" ? "user-avatar" : ""
                      }`}
                    >
                      {message.role === "user"
                        ? <User size={17} />
                        : <Bot size={18} />}
                    </div>

                    <div className="message-body">
                      <div className="message-name">
                        {message.role === "user" ? "YOU" : "NEXORA AI"}
                      </div>

                      <div className="message-text">
                        {message.content}
                      </div>

                      {message.role === "assistant" && (
                        <div className="message-actions">
                          <button
                            className="copy-button"
                            onClick={() => copyMessage(message.content, index)}
                          >
                            {copied === index
                              ? <Check size={13} />
                              : <Copy size={13} />}
                            {copied === index ? "Copied" : "Copy"}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="message">
                    <div className="avatar">
                      <Bot size={18} />
                    </div>
                    <div className="message-body">
                      <div className="message-name">NEXORA AI</div>
                      <div className="message-text" style={{ color: "#c9a45d" }}>
                        <Loader2
                          size={15}
                          style={{
                            display: "inline",
                            animation: "spin 1s linear infinite"
                          }}
                        /> Thinking...
                      </div>
                    </div>
                  </div>
                )}

                <div ref={bottomRef} />
              </div>
            )}

            {error && (
              <div className="error-box">
                <AlertCircle size={16} /> {error}
              </div>
            )}

            <div className="composer-wrap">
              <div className="composer">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder="Message Nexora AI..."
                  rows={2}
                />

                <div className="composer-bottom">
                  <span className="composer-hint">
                    Enter to send · Shift + Enter for new line
                  </span>
                  <button
                    className="send-button"
                    onClick={sendMessage}
                    disabled={!input.trim() || loading}
                  >
                    {loading
                      ? <Loader2 size={15} />
                      : <Send size={15} />}
                    Send
                  </button>
                </div>
              </div>
              <div className="footer-note">
                NEXORA AI can make mistakes. Verify important information.
              </div>
            </div>
          </section>
        ) : (
          <section className="content">
            <div className="studio-header">
              <div className="eyebrow">CREATE SOMETHING EXTRAORDINARY</div>
              <h1>
                AI <span className="gold-text">Image Studio</span>
              </h1>
              <p>Turn your imagination into images with AI.</p>
            </div>

            <div className="studio-card">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  color: "#e6c47e"
                }}
              >
                <WandSparkles size={21} />
                <strong>Image Generator</strong>
              </div>

              <label className="field-label">
                Describe your image
              </label>
              <textarea
                value={imagePrompt}
                onChange={e => setImagePrompt(e.target.value)}
                placeholder="Example: A giant dragon flying over a futuristic golden city at sunset, cinematic lighting, ultra detailed..."
              />

              <label className="field-label">Visual style</label>
              <select
                value={imageStyle}
                onChange={e => setImageStyle(e.target.value)}
              >
                <option>Cinematic realistic</option>
                <option>Photorealistic</option>
                <option>3D animation</option>
                <option>Anime</option>
                <option>Digital art</option>
                <option>Fantasy</option>
                <option>Minimalist</option>
              </select>

              <button
                className="primary-button"
                onClick={generateImage}
                disabled={!imagePrompt.trim() || imageLoading}
              >
                {imageLoading ? (
                  <>
                    <Loader2 size={17} /> Generating image...
                  </>
                ) : (
                  <>
                    <Sparkles size={17} /> Generate image
                  </>
                )}
              </button>

              {error && (
                <div className="error-box" style={{ marginTop: 15 }}>
                  <AlertCircle size={16} /> {error}
                </div>
              )}

              {imageLoading && (
                <div className="empty-preview">
                  <Loader2
                    size={28}
                    style={{
                      color: "#d6b46e",
                      animation: "spin 1s linear infinite"
                    }}
                  />
                  <div style={{ marginTop: 12 }}>
                    Creating your image. Please wait...
                  </div>
                </div>
              )}

              {generatedImage ? (
                <div className="image-preview">
                  <img
                    src={generatedImage}
                    alt="AI generated artwork"
                  />
                  <div className="download-row">
                    <a
                      className="download-link"
                      href={generatedImage}
                      download="nexora-ai-image.png"
                    >
                      <Download size={15} /> Download image
                    </a>
                  </div>
                </div>
              ) : !imageLoading && (
                <div className="empty-preview">
                  <ImageIcon
                    size={30}
                    style={{ color: "#a58a56", marginBottom: 10 }}
                  />
                  <div>Your generated image will appear here.</div>
                </div>
              )}
            </div>

            <div className="footer-note">
              Image generation requires your configured Cloudflare API.
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
