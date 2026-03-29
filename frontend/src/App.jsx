// App.jsx
import React, { useState, useRef, useEffect, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import Message from "./components/Message";
import WelcomeScreen from "./components/WelcomeScreen";
import { sendMessage, clearSession } from "./utils/api";
import "./index.css";

const SESSION_KEY = "railmind_session_id";

function getOrCreateSession() {
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = uuidv4();
    sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

function TypingIndicator() {
  return (
    <div className="message-row bot">
      <div className="message-avatar bot">🚂</div>
      <div className="message-content">
        <div className="message-bubble bot">
          <div className="typing-indicator">
            <div className="typing-dot" />
            <div className="typing-dot" />
            <div className="typing-dot" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [sessionId] = useState(getOrCreateSession);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const addMessage = useCallback((role, content, extras = {}) => {
    setMessages((prev) => [
      ...prev,
      { role, content, timestamp: Date.now(), ...extras },
    ]);
  }, []);

  const handleSend = useCallback(
    async (text) => {
      const msg = (text || input).trim();
      if (!msg || isLoading) return;

      setInput("");
      setShowWelcome(false);
      setIsLoading(true);
      addMessage("user", msg);

      try {
        const response = await sendMessage(msg, sessionId);

        addMessage("assistant", response.message, {
          type: response.type,
          data: response.data,
        });
      } catch (err) {
        console.error(err);
        addMessage(
          "assistant",
          "Sorry, I couldn't connect to the server. Please check that the backend is running on port 5000.",
          { type: "error" }
        );
      } finally {
        setIsLoading(false);
        setTimeout(() => inputRef.current?.focus(), 100);
      }
    },
    [input, isLoading, sessionId, addMessage]
  );

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleReset = async () => {
    try {
      await clearSession(sessionId);
      sessionStorage.removeItem(SESSION_KEY);
      window.location.reload();
    } catch (e) {
      window.location.reload();
    }
  };

  const handleCheckAvailability = (train) => {
    if (!train) return;
    handleSend(`Check availability for train ${train.trainNumber}`);
  };

  const handleQuickReply = (reply) => {
    handleSend(reply);
  };

  const handleExampleClick = (example) => {
    setInput(example);
    inputRef.current?.focus();
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-brand">
          <div className="header-logo">🚂</div>
          <div>
            <div className="header-title">RailMind</div>
            <div className="header-subtitle">AI Travel Agent</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div className="header-status">
            <div className="status-dot" />
            Online
          </div>
          <button className="btn-reset" onClick={handleReset}>
            New Search
          </button>
        </div>
      </header>

      {/* Messages */}
      <div className="messages-container">
        {showWelcome && messages.length === 0 ? (
          <WelcomeScreen onExampleClick={handleExampleClick} />
        ) : (
          messages.map((msg, i) => (
            <Message
              key={i}
              msg={msg}
              onQuickReply={handleQuickReply}
              onCheckAvailability={handleCheckAvailability}
            />
          ))
        )}
        {isLoading && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="input-area">
        <div className="input-wrapper">
          <textarea
            ref={inputRef}
            className="message-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about trains, flights, routes... (e.g. 'Delhi to Mumbai tomorrow')"
            rows={1}
            disabled={isLoading}
          />
          <button
            className="send-button"
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            title="Send message"
          >
            ➤
          </button>
        </div>
        <div className="input-hint">
          Powered by Gemini · IRCTC Live API · Press Enter to send
        </div>
      </div>
    </div>
  );
}
