
import React, { useState, useEffect, useRef } from "react";
import {
  Plus, MessageSquare, Send, Menu, X, Trash2,
  Sparkles, PanelLeftClose, Copy, Check, Bot
} from "lucide-react";

const STORAGE_KEY = "nexora_chats_v2";

const styles = `
* { box-sizing: border-box; }
body { margin: 0; background: #08090d; color: #f5f5f7; font-family: Inter, system-ui, sans-serif; }
button, textarea { font: inherit; }
button { cursor: pointer; }
.app { display:flex; height:100dvh; overflow:hidden; background:#08090d; }
.sidebar { width:270px; flex-shrink:0; background:#0d0f14; border-right:1px solid #242630; display:flex; flex-direction:column; padding:18px 12px; transition:transform .25s; }
.brand { display:flex; align-items:center; gap:10px; padding:5px 9px 24px; font-size:20px; font-weight:750; letter-spacing:1px; }
.brand-icon { width:34px; height:34px; border-radius:11px; display:grid; place-items:center; background:#c8a96b; color:#08090d; }
.new-chat { display:flex; align-items:center; gap:10px; width:100%; padding:12px; border:1px solid #343640; background:#171920; color:#fff; border-radius:11px; text-align:left; }
.new-chat:hover, .history-item:hover { background:#22242d; }
.history-title { color:#858894; font-size:11px; letter-spacing:1.3px; padding:25px 10px 10px; }
.history { flex:1; overflow-y:auto; }
.history-item { display:flex; align-items:center; gap:8px; padding:11px 10px; border-radius:9px; color:#c7c8ce; font-size:13px; cursor:pointer; }
.history-item.active { background:#20222a; color:#fff; }
.history-name { overflow:hidden; white-space:nowrap; text-overflow:ellipsis; flex:1; }
.delete-chat { background:none; border:0; color:#92949e; padding:3px; }
.sidebar-footer { border-top:1px solid #252731; padding:15px 9px 0; color:#9b9da7; font-size:12px; }
.main { flex:1; min-width:0; display:flex; flex-direction:column; position:relative; }
.topbar { height:58px; flex-shrink:0; border-bottom:1px solid #20222a; display:flex; align-items:center; justify-content:space-between; padding:0 20px; }
.top-left { display:flex; align-items:center; gap:12px; }
.icon-btn { border:0; background:transparent; color:#c6c7ce; padding:7px; border-radius:8px; display:grid; place-items:center; }
.icon-btn:hover { background:#22242b; }
.model-label { font-size:13px; color:#d8d8dc; font-weight:600; }
.online { color:#bba16c; font-size:11px; }
.chat-scroll { flex:1; overflow-y:auto; scroll-behavior:smooth; padding:35px 20px 25px; }
.chat-inner { max-width:790px; margin:0 auto; width:100%; }
.welcome { min-height:65vh; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:25px 0; }
.welcome-icon { width:60px; height:60px; border-radius:20px; display:grid; place-items:center; color:#101116; background:linear-gradient(135deg,#e4cc98,#b18b4d); margin-bottom:22px; }
.welcome h1 { font-size:30px; margin:0 0 10px; letter-spacing:-1px; }
.welcome p { color:#9699a4; font-size:14px; line-height:1.7; max-width:420px; }
.suggestions { display:grid; grid-template-columns:1fr 1fr; gap:10px; width:100%; max-width:570px; margin-top:25px; }
.suggestion { background:#111319; border:1px solid #292c36; color:#c9cad0; border-radius:12px; padding:14px; text-align:left; font-size:13px; }
.suggestion:hover { border-color:#a88d5a; background:#171920; }
.message-row { display:flex; gap:13px; margin:0 0 30px; align-items:flex-start; }
.message-row.user { justify-content:flex-end; }
.avatar { width:31px; height:31px; flex-shrink:0; border-radius:50%; display:grid; place-items:center; background:#c8a96b; color:#101116; }
.assistant-avatar { background:#20232c; color:#d5b879; border:1px solid #41414a; }
.message-content { min-width:0; max-width:85%; }
.user-bubble { background:#22242d; border:1px solid #30323b; border-radius:17px 17px 4px 17px; padding:12px 16px; color:#f2f2f4; line-height:1.65; white-space:pre-wrap; overflow-wrap:anywhere; font-size:14px; }
.assistant-text { color:#e1e1e5; font-size:14px; line-height:1.85; white-space:pre-wrap; overflow-wrap:anywhere; padding:2px 0; }
.message-actions { display:flex; gap:5px; margin-top:9px; }
.message-actions button { background:none; border:0; color:#888b96; padding:5px; display:flex; align-items:center; gap:5px; font-size:11px; }
.message-actions button:hover { color:#d6bb83; }
.typing { color:#b4b5bd; font-size:13px; display:flex; gap:5px; align-items:center; padding:8px 0; }
.composer-area { flex-shrink:0; padding:12px 20px 18px; background:linear-gradient(transparent,#08090d 20%); }
.composer { max-width:790px; margin:auto; background:#15171e; border:1px solid #383a45; border-radius:18px; padding:12px 12px 10px 16px; box-shadow:0 8px 35px #0006; }
.composer:focus-within { border-color:#9e8455; }
.composer textarea { width:100%; background:transparent; color:#fff; border:0; outline:0; resize:none; min-height:28px; max-height:170px; line-height:1.6; font-size:14px; }
.composer textarea::placeholder { color:#777b87; }
.composer-bottom { display:flex; justify-content:space-between; align-items:center; margin-top:7px; }
.composer-hint { color:#737681; font-size:10px; }
.send-btn { width:36px; height:36px; border:0; border-radius:11px; display:grid; place-items:center; background:#c8a96b; color:#101116; }
.send-btn:disabled { opacity:.35; cursor:not-allowed; }
.disclaimer { text-align:center; color:#686b75; font-size:10px; padding-top:10px; }
.mobile-overlay { display:none; }
@media(max-width:700px) {
 .sidebar { position:fixed; z-index:10; top:0; bottom:0; left:0; transform:translateX(-105%); width:285px; box-shadow:15px 0 40px #0008; }
 .sidebar.open { transform:translateX(0); }
 .mobile-overlay.show { display:block; position:fixed; inset:0; background:#0009; z-index:9; }
 .topbar { padding:0 12px; }
 .chat-scroll { padding:24px 14px; }
 .composer-area { padding:8px 10px 12px; }
 .message-content { max-width:88%; }
 .welcome h1 { font-size:25px; }
 .suggestions { grid-template-columns:1fr; }
}
`;

function makeChat() {
  return {
    id: Date.now().toString(),
    title: "New chat",
    messages: [],
    updatedAt: Date.now()
  };
}

export default function App() {
  const [chats, setChats] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(saved) && saved.length ? saved : [makeChat()];
    } catch {
      return [makeChat()];
    }
  });

  const [activeId, setActiveId] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return saved?.[0]?.id || null;
    } catch {
      return null;
    }
  });

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  const activeChat = chats.find(c => c.id === activeId) || chats[0];
  const messages = activeChat?.messages || [];

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  useEffect(() => {
    if (!activeId && chats[0]) setActiveId(chats[0].id);
  }, [activeId, chats]);

  function updateChat(id, updater) {
    setChats(prev => prev.map(chat =>
      chat.id === id ? updater(chat) : chat
    ));
  }

  function newChat() {
    const chat = makeChat();
    setChats(prev => [chat, ...prev]);
    setActiveId(chat.id);
    setInput("");
    setSidebarOpen(false);
  }

  function selectChat(id) {
    setActiveId(id);
    setSidebarOpen(false);
  }

  function deleteChat(id, e) {
    e.stopPropagation();
    const remaining = chats.filter(c => c.id !== id);
    const next = remaining.length ? remaining : [makeChat()];
    setChats(next);
    if (activeId === id) setActiveId(next[0].id);
  }

  async function sendMessage(text = input) {
    const clean = text.trim();
    if (!clean || loading || !activeChat) return;

    const chatId = activeChat.id;
    const userMessage = { role: "user", text: clean, id: Date.now() };

    const updatedMessages = [...activeChat.messages, userMessage];

    updateChat(chatId, chat => ({
      ...chat,
      title: chat.messages.length === 0
        ? clean.slice(0, 42)
        : chat.title,
      messages: updatedMessages,
      updatedAt: Date.now()
    }));

    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map(m => ({
            role: m.role,
            content: m.text
          }))
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AI request failed.");
      }

      if (!data.reply) {
        throw new Error("AI returned an empty response.");
      }

      updateChat(chatId, chat => ({
        ...chat,
        messages: [
          ...chat.messages,
          { role: "assistant", text: data.reply, id: Date.now() + 1 }
        ],
        updatedAt: Date.now()
      }));

    } catch (error) {
      updateChat(chatId, chat => ({
        ...chat,
        messages: [
          ...chat.messages,
          {
            role: "assistant",
            text: "Sorry, something went wrong: " + error.message,
            id: Date.now() + 2,
            error: true
          }
        ]
      }));
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  async function copyMessage(message) {
    try {
      await navigator.clipboard.writeText(message.text);
      setCopiedId(message.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      setCopiedId(null);
    }
  }

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <div
          className={`mobile-overlay ${sidebarOpen ? "show" : ""}`}
          onClick={() => setSidebarOpen(false)}
        />

        <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
          <div className="brand">
            <div className="brand-icon"><Sparkles size={19} /></div>
            NEXORA
          </div>

          <button className="new-chat" onClick={newChat}>
            <Plus size={18} /> New chat
          </button>

          <div className="history-title">YOUR CONVERSATIONS</div>

          <div className="history">
            {chats.map(chat => (
              <div
                key={chat.id}
                className={`history-item ${chat.id === activeId ? "active" : ""}`}
                onClick={() => selectChat(chat.id)}
              >
                <MessageSquare size={15} />
                <span className="history-name">{chat.title}</span>
                <button
                  className="delete-chat"
                  onClick={e => deleteChat(chat.id, e)}
                  title="Delete chat"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          <div className="sidebar-footer">
            <Sparkles size={13} style={{ display:"inline", marginRight:7 }} />
            NEXORA AI · Your AI companion
          </div>
        </aside>

        <main className="main">
          <header className="topbar">
            <div className="top-left">
              <button className="icon-btn" onClick={() => setSidebarOpen(true)}>
                <Menu size={20} />
              </button>
              <span className="model-label">NEXORA AI</span>
              <span className="online">● Online</span>
            </div>
            <button className="icon-btn" onClick={newChat} title="New chat">
              <Plus size={20} />
            </button>
          </header>

          <section className="chat-scroll">
            <div className="chat-inner">
              {messages.length === 0 ? (
                <div className="welcome">
                  <div className="welcome-icon"><Sparkles size={29} /></div>
                  <h1>What can I help with?</h1>
                  <p>
                    Ask anything. Explore ideas, learn something new,
                    solve problems, or just have a conversation.
                  </p>
                  <div className="suggestions">
                    {[
                      "Explain something in simple words",
                      "Help me build a new business idea",
                      "Teach me something interesting",
                      "Let's brainstorm something creative"
                    ].map(item => (
                      <button
                        key={item}
                        className="suggestion"
                        onClick={() => sendMessage(item)}
                      >
                        {item} →
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map(message => (
                  <div
                    className={`message-row ${message.role === "user" ? "user" : ""}`}
                    key={message.id}
                  >
                    {message.role === "assistant" && (
                      <div className="avatar assistant-avatar">
                        <Sparkles size={16} />
                      </div>
                    )}

                    <div className="message-content">
                      {message.role === "user" ? (
                        <div className="user-bubble">{message.text}</div>
                      ) : (
                        <>
                          <div className="assistant-text">{message.text}</div>
                          <div className="message-actions">
                            <button onClick={() => copyMessage(message)}>
                              {copiedId === message.id
                                ? <Check size={14} />
                                : <Copy size={14} />}
                              {copiedId === message.id ? "Copied" : "Copy"}
                            </button>
                          </div>
                        </>
                      )}
                    </div>

                    {message.role === "user" && (
                      <div className="avatar"><span>U</span></div>
                    )}
                  </div>
                ))
              )}

              {loading && (
                <div className="message-row">
                  <div className="avatar assistant-avatar"><Sparkles size={16} /></div>
                  <div className="typing">NEXORA is thinking...</div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          </section>

          <footer className="composer-area">
            <div className="composer">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={e => {
                  setInput(e.target.value);
                  e.target.style.height = "auto";
                  e.target.style.height = Math.min(e.target.scrollHeight, 170) + "px";
                }}
                onKeyDown={handleKeyDown}
                placeholder="Message NEXORA..."
                rows={1}
              />
              <div className="composer-bottom">
                <span className="composer-hint">Enter to send · Shift + Enter for new line</span>
                <button
                  className="send-btn"
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || loading}
                  title="Send message"
                >
                  <Send size={17} />
                </button>
              </div>
            </div>
            <div className="disclaimer">
              NEXORA AI can make mistakes. Check important information.
            </div>
          </footer>
        </main>
      </div>
    </>
  );
}
