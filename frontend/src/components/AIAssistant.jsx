import React, { useState, useRef, useEffect } from "react";
import "./AIAssistant.css";

const SUGGESTED_QUESTIONS = [
  "What are the Fundamental Rights of Indian citizens?",
  "Explain Article 370 and its significance",
  "What is the Directive Principles of State Policy?",
  "How can a constitutional amendment be made?",
  "What does Article 21 say about Right to Life?",
  "Explain the concept of Parliamentary Supremacy in India",
  "What are the duties of Indian citizens under Article 51A?",
];

export default function AIAssistant({ user }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: `Namaste! 🙏 I'm your **Constitutional AI Assistant**. I'm here to help you explore and understand the Indian Constitution — from fundamental rights and directive principles to amendments and landmark judgments.\n\nAsk me anything about the Constitution of India!`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text) => {
    const userMessage = text || input.trim();
    if (!userMessage || loading) return;

    setInput("");
    setError(null);
    const updatedMessages = [...messages, { role: "user", content: userMessage }];
    setMessages(updatedMessages);
    setLoading(true);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `You are an expert AI assistant specializing in the Constitution of India. You help citizens understand their constitutional rights, duties, articles, amendments, and landmark Supreme Court judgments. 

Your responses should be:
- Accurate and based on the actual text of the Indian Constitution
- Clear and accessible to all Indian citizens regardless of their legal background
- Include relevant article numbers when discussing specific provisions
- Cite important Supreme Court cases when relevant
- Encourage constitutional literacy and civic participation

When users ask non-constitutional questions, gently redirect them back to constitutional topics.

Respond in a helpful, educational tone. Use emojis sparingly for readability.`,
          messages: updatedMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error.message || "API error occurred");
      }

      const assistantReply = data.content?.[0]?.text || "I couldn't generate a response. Please try again.";
      setMessages([...updatedMessages, { role: "assistant", content: assistantReply }]);
    } catch (err) {
      console.error("AI Error:", err);
      setError("Failed to get a response. Please check your connection and try again.");
      setMessages(updatedMessages);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatMessage = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>")
      .replace(/\n/g, "<br/>");
  };

  return (
    <div className="ai-assistant">
      <div className="ai-header">
        <div className="ai-header-left">
          <span className="ai-avatar">⚖️</span>
          <div>
            <h2>Constitutional AI Assistant</h2>
            <p>Powered by Claude · Indian Constitution Expert</p>
          </div>
        </div>
        <div className="ai-badge">Beta</div>
      </div>

      <div className="ai-body">
        <div className="messages-container">
          {messages.map((msg, idx) => (
            <div key={idx} className={`message ${msg.role}`}>
              <div className="message-avatar">
                {msg.role === "assistant" ? "⚖️" : (user?.name?.[0]?.toUpperCase() || "U")}
              </div>
              <div
                className="message-bubble"
                dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
              />
            </div>
          ))}

          {loading && (
            <div className="message assistant">
              <div className="message-avatar">⚖️</div>
              <div className="message-bubble typing">
                <span></span><span></span><span></span>
              </div>
            </div>
          )}

          {error && (
            <div className="ai-error">
              ⚠️ {error}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {messages.length <= 1 && (
          <div className="suggested-questions">
            <p className="suggestions-label">💡 Try asking:</p>
            <div className="suggestions-grid">
              {SUGGESTED_QUESTIONS.map((q, i) => (
                <button key={i} className="suggestion-chip" onClick={() => sendMessage(q)}>
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="ai-input-area">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about the Indian Constitution, fundamental rights, articles..."
            rows={2}
            disabled={loading}
          />
          <button
            className="send-btn"
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
          >
            {loading ? "⏳" : "➤"}
          </button>
        </div>
        <p className="ai-disclaimer">
          AI responses are for educational purposes only. For legal advice, consult a qualified lawyer.
        </p>
      </div>
    </div>
  );
}
