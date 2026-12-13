
import React, { useState } from "react";
import {
  Sparkles, MessageSquare, Image, Box, Code2,
  Settings, Plus, Menu, X, ArrowUp, Paperclip,
  PanelLeftClose, Crown
} from "lucide-react";

const modes = [
  { name: "AI Chat", icon: MessageSquare },
  { name: "Image Studio", icon: Image },
  { name: "Animation Studio", icon: Box },
  { name: "Code Assistant", icon: Code2 },
];

export default function App() {
  const [active, setActive] = useState("AI Chat");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [sidebar, setSidebar] = useState(true);
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    const text = message.trim();

    if (!text || loading) return;

    const userMessage = { role: "user", text };

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages.map((msg) => ({
            role: msg.role,
            content: msg.text,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AI request failed.");
      }

      if (!data.reply) {
        throw new Error("AI returned an empty response.");
      }

      setMessages((previous) => [
        ...previous,
        { role: "assistant", text: data.reply },
      ]);

    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: `Sorry, something went wrong: ${error.message}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const titles = {
    "AI Chat": "What can I help you with?",
    "Image Studio": "Bring your imagination to life.",
    "Animation Studio": "Create something in motion.",
    "Code Assistant": "What are we building today?",
  };

  return (
    <div className="nexora">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #08090D; }
        .nexora {
          min-height: 100vh; display: flex; background: #08090D;
          color: #F5F5F7; font-family: Inter, Arial, sans-serif;
        }
        .sidebar {
          width: 250px; flex-shrink: 0; background: #0D0F14;
          border-right: 1px solid #22242B; padding: 22px 15px;
          display: flex; flex-direction: column;
        }
        .brand { display:flex; align-items:center; gap:11px;
          padding: 5px 9px 28px; }
        .brand-icon { background:#C8A96B; color:#08090D;
          width:35px; height:35px; border-radius:11px;
          display:grid; place-items:center; }
        .brand-name { font-size:20px; letter-spacing:2px;
          font-weight:800; }
        .gold { color:#C8A96B; }
        .new-chat { width:100%; padding:12px; border-radius:10px;
          border:1px solid #39342B; background:#171710;
          color:#E7D4AD; display:flex; align-items:center;
          gap:10px; cursor:pointer; font-size:13px; }
        .section-label { color:#737783; font-size:10px;
          letter-spacing:1.7px; margin:29px 10px 12px; }
        .nav-item { width:100%; display:flex; align-items:center;
          gap:12px; padding:12px 11px; margin:3px 0;
          border:0; border-radius:9px; background:transparent;
          color:#A5A8B1; cursor:pointer; text-align:left;
          font-size:13px; transition:.2s; }
        .nav-item:hover { background:#191B21; color:white; }
        .nav-item.active { color:#E4C98F; background:#211D15;
          border:1px solid #393020; }
        .sidebar-bottom { margin-top:auto; border-top:1px solid #24262D;
          padding-top:15px; }
        .profile { display:flex; align-items:center; gap:10px;
          padding:10px; color:#D6D7DC; font-size:12px; }
        .avatar { width:34px; height:34px; border-radius:50%;
          background:linear-gradient(135deg,#C8A96B,#746044);
          color:#08090D; display:grid; place-items:center;
          font-weight:bold; }
        .main { flex:1; min-width:0; display:flex;
          flex-direction:column; min-height:100vh; }
        .topbar { height:66px; border-bottom:1px solid #202229;
          display:flex; align-items:center; justify-content:space-between;
          padding:0 25px; }
        .top-left { display:flex; align-items:center; gap:14px; }
        .top-title { font-size:13px; font-weight:600; }
        .top-right { display:flex; align-items:center; gap:10px; }
        .icon-btn { background:transparent; color:#A9ABB4;
          border:0; padding:8px; cursor:pointer; border-radius:8px; }
        .icon-btn:hover { background:#202229; color:white; }
        .workspace { flex:1; width:100%; max-width:900px;
          margin:0 auto; padding:25px 25px 155px; }
        .welcome { min-height:55vh; display:flex; flex-direction:column;
          align-items:center; justify-content:center; text-align:center; }
        .sparkle { width:55px; height:55px; border-radius:18px;
          display:grid; place-items:center; color:#D5B77D;
          background:#1D1912; border:1px solid #423724;
          margin-bottom:24px; }
        .welcome h1 { font-size:clamp(26px,4vw,38px);
          letter-spacing:-1.3px; margin:0 0 13px; }
        .welcome p { color:#9295A0; font-size:14px;
          line-height:1.7; margin:0; }
        .suggestions { display:grid; grid-template-columns:1fr 1fr;
          gap:11px; width:100%; max-width:590px; margin-top:38px; }
        .suggestion { text-align:left; background:#111319;
          border:1px solid #292B33; color:#E6E6E9;
          padding:15px; border-radius:12px; cursor:pointer;
          font-size:12px; line-height:1.6; }
        .suggestion:hover { border-color:#927849; background:#171710; }
        .suggestion strong { display:block; margin-bottom:4px;
          color:#D8BE8C; font-size:13px; }
        .messages { display:flex; flex-direction:column; gap:25px;
          padding-top:30px; }
        .message { display:flex; gap:13px; max-width:85%;
          align-items:flex-start; }
        .message.user { margin-left:auto; flex-direction:row-reverse; }
        .message-bubble { background:#171920; border:1px solid #292C35;
          padding:14px 17px; border-radius:16px;
          font-size:14px; line-height:1.7; white-space:pre-wrap;
          overflow-wrap:anywhere; }
        .user .message-bubble { background:#211D15;
          border-color:#453924; }
        .message-avatar { width:30px; height:30px; flex-shrink:0;
          border-radius:10px; display:grid; place-items:center;
          background:#211D15; color:#D4B77D; }
        .user .message-avatar { background:#252832; color:#EEE; }
        .typing { color:#C8A96B; font-size:13px;
          padding:12px 4px; }
        .composer-area { position:fixed; bottom:0; left:250px;
          right:0; padding:25px 25px 17px;
          background:linear-gradient(transparent,#08090D 24%); }
        .composer { max-width:800px; margin:auto;
          border:1px solid #37342D; background:#111319;
          border-radius:17px; padding:13px 14px;
          box-shadow:0 10px 40px #0008; }
        .composer textarea { display:block; width:100%; resize:none;
          border:0; outline:0; background:transparent;
          color:#F5F5F7; font:14px Arial; min-height:45px;
          padding:5px 3px; }
        .composer textarea::placeholder { color:#747783; }
        .composer-actions { display:flex; justify-content:space-between;
          align-items:center; }
        .send-btn { width:36px; height:36px; border:0;
          border-radius:11px; background:#C8A96B;
          color:#090A0D; display:grid; place-items:center;
          cursor:pointer; }
        .send-btn:hover { background:#E0C58E; }
        .send-btn:disabled { opacity:.45; cursor:not-allowed; }
        .disclaimer { text-align:center; color:#656873;
          font-size:10px; margin-top:12px; }
        .mobile-menu { display:none; }
        @media(max-width:700px) {
          .sidebar { position:fixed; z-index:10; inset:0 auto 0 0;
            width:260px; box-shadow:10px 0 40px #0009; }
          .sidebar.closed { display:none; }
          .mobile-menu { display:inline-flex; }
          .topbar { padding:0 14px; height:59px; }
          .workspace { padding:15px 15px 160px; }
          .composer-area { left:0; padding:18px 13px 12px; }
          .welcome { min-height:53vh; }
          .suggestions { grid-template-columns:1fr; margin-top:25px; }
          .message { max-width:95%; }
        }
      `}</style>

      <aside className={`sidebar ${sidebar ? "" : "closed"}`}>
        <div className="brand">
          <div className="brand-icon"><Sparkles size={19}/></div>
          <div className="brand-name">NEXORA<span className="gold">.</span></div>
        </div>

        <button className="new-chat" onClick={() => {
          setMessages([]);
          setMessage("");
          setActive("AI Chat");
        }}>
          <Plus size={17}/> New conversation
        </button>

        <div className="section-label">WORKSPACE</div>

        {modes.map(({name, icon: Icon}) => (
          <button key={name}
            className={`nav-item ${active === name ? "active" : ""}`}
            onClick={() => {
              setActive(name);
              setMessages([]);
            }}>
            <Icon size={17}/> {name}
          </button>
        ))}

        <div className="sidebar-bottom">
          <button className="nav-item">
            <Settings size={17}/> Settings
          </button>
          <div className="profile">
            <div className="avatar">N</div>
            <div>
              <strong>NEXORA USER</strong>
              <div style={{color:"#777B85",marginTop:4}}>Free workspace</div>
            </div>
            <Crown size={16} className="gold"/>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="top-left">
            <button className="icon-btn mobile-menu"
              onClick={() => setSidebar(!sidebar)}>
              {sidebar ? <X size={19}/> : <Menu size={19}/>}
            </button>
            <span className="top-title">{active}</span>
            <span className="gold" style={{fontSize:11}}>• WORKSPACE</span>
          </div>
          <div className="top-right">
            <span style={{fontSize:11,color:"#9295A0"}}>NEXORA AI</span>
            <button className="icon-btn" title="Toggle sidebar"
              onClick={() => setSidebar(!sidebar)}>
              <PanelLeftClose size={18}/>
            </button>
          </div>
        </header>

        <section className="workspace">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="sparkle"><Sparkles size={27}/></div>
              <h1>{titles[active]}</h1>
              <p>
                Your ideas deserve more than ordinary tools.<br/>
                Welcome to your creative workspace.
              </p>
              <div className="suggestions">
                <button className="suggestion"
                  onClick={() => setMessage("Help me plan a new business idea.")}>
                  <strong>✦ Explore an idea</strong>
                  Turn a thought into a clear plan.
                </button>
                <button className="suggestion"
                  onClick={() => setMessage("Write a creative story for me.")}>
                  <strong>✧ Create something</strong>
                  Start with a blank page.
                </button>
                <button className="suggestion"
                  onClick={() => setMessage("Help me build a website.")}>
                  <strong>⌘ Build a project</strong>
                  Bring your next project to life.
                </button>
                <button className="suggestion"
                  onClick={() => setMessage("Explain a difficult topic simply.")}>
                  <strong>◇ Learn something</strong>
                  Make complex ideas simple.
                </button>
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((msg, i) => (
                <div className={`message ${msg.role}`} key={i}>
                  <div className="message-avatar">
                    {msg.role === "user" ? "U" : <Sparkles size={16}/>}
                  </div>
                  <div className="message-bubble">{msg.text}</div>
                </div>
              ))}

              {loading && (
                <div className="message assistant">
                  <div className="message-avatar">
                    <Sparkles size={16}/>
                  </div>
                  <div className="typing">NEXORA is thinking...</div>
                </div>
              )}
            </div>
          )}
        </section>

        <div className="composer-area">
          <div className="composer">
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder={`Message ${active}...`}
              rows={2}
            />
            <div className="composer-actions">
              <button className="icon-btn" title="Attach file">
                <Paperclip size={18}/>
              </button>
              <button
                className="send-btn"
                onClick={sendMessage}
                disabled={loading || !message.trim()}
                title="Send message">
                <ArrowUp size={19}/>
              </button>
            </div>
          </div>
          <div className="disclaimer">
            NEXORA can make mistakes. Verify important information.
          </div>
        </div>
      </main>
    </div>
  );
}
