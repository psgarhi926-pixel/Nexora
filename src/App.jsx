
import React, { useState } from "react";
import {
  Sparkles,
  MessageSquare,
  Image,
  Box,
  Code2,
  Plus,
  Send,
  Menu,
  Zap,
  ArrowUpRight,
  Layers,
  Settings,
  Bot
} from "lucide-react";

export default function App() {
  const [mode, setMode] = useState("AI Chat");
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState([]);
  const [sidebar, setSidebar] = useState(true);

  const modes = [
    { name: "AI Chat", icon: MessageSquare },
    { name: "Image Studio", icon: Image },
    { name: "Animation Studio", icon: Box },
    { name: "Code Assistant", icon: Code2 }
  ];

  function sendMessage() {
    if (!prompt.trim()) return;

    setMessages((old) => [
      ...old,
      { role: "user", text: prompt.trim() }
    ]);

    setPrompt("");
  }

  return (
    <div className="app">
      <aside className={`sidebar ${sidebar ? "" : "hidden"}`}>
        <div className="brand">
          <div className="brand-icon"><Sparkles /></div>
          <span>NEXORA<span className="brand-ai"> AI</span></span>
        </div>

        <button className="new-chat" onClick={() => setMessages([])}>
          <Plus size={18} /> New creation
        </button>

        <p className="side-label">WORKSPACE</p>

        {modes.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.name}
              className={`nav-item ${mode === item.name ? "active" : ""}`}
              onClick={() => setMode(item.name)}
            >
              <Icon size={18} />
              {item.name}
            </button>
          );
        })}

        <div className="sidebar-bottom">
          <div className="upgrade">
            <Zap size={20} />
            <div>
              <strong>Unlock your creativity</strong>
              <small>Explore your AI workspace</small>
            </div>
          </div>
          <button className="nav-item">
            <Settings size={18} /> Settings
          </button>
          <div className="profile">
            <div className="avatar">N</div>
            <div>
              <strong>Nexora User</strong>
              <small>Free workspace</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="icon-btn" onClick={() => setSidebar(!sidebar)}>
            <Menu />
          </button>
          <div className="workspace-name">
            <Layers size={17} /> Workspace
          </div>
          <button className="plan-button">Free Plan <ArrowUpRight size={15} /></button>
        </header>

        <section className="content">
          <div className="hero">
            <div className="hero-tag"><Sparkles size={14} /> YOUR AI CREATIVE WORKSPACE</div>
            <h1>Imagine it.<br /><span>Create it.</span></h1>
            <p>One workspace for ideas, intelligence and creation.</p>
          </div>

          <div className="mode-grid">
            {modes.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.name}
                  className={`mode-card ${mode === item.name ? "selected" : ""}`}
                  onClick={() => setMode(item.name)}
                >
                  <Icon size={22} />
                  <strong>{item.name}</strong>
                  <ArrowUpRight className="card-arrow" size={16} />
                </button>
              );
            })}
          </div>

          <div className="composer">
            <div className="composer-heading">
              <Bot size={19} />
              <strong>{mode}</strong>
              <span>• NEXORA WORKSPACE</span>
            </div>

            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder={
                mode === "AI Chat"
                  ? "Ask anything or describe your idea..."
                  : mode === "Image Studio"
                  ? "Describe the image you want to create..."
                  : mode === "Animation Studio"
                  ? "Describe a 3D animated world or scene..."
                  : "Describe the code you want to build..."
              }
            />

            <div className="composer-footer">
              <span>Be creative. Think bigger.</span>
              <button className="send-button" onClick={sendMessage}>
                <Send size={17} /> Send
              </button>
            </div>
          </div>

          <div className="results">
            {messages.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon"><Sparkles size={22} /></div>
                <strong>Your next big idea starts here.</strong>
                <p>Choose a workspace and enter your first prompt.</p>
              </div>
            ) : (
              messages.map((message, index) => (
                <div className="message" key={index}>
                  <div className="message-avatar">You</div>
                  <p>{message.text}</p>
                </div>
              ))
            )}
          </div>

          <footer className="footer">
            <span>NEXORA AI</span>
            <span>Built for imagination ✦</span>
          </footer>
        </section>
      </main>
    </div>
  );
}
