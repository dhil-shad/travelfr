import React, { useState, useEffect, useRef } from "react";
import { chatBotAPI } from "../api/fetchApi";
import { GoDotFill } from "react-icons/go";
import "./Chatbot.css";
import { IoArrowBackCircleSharp } from "react-icons/io5";
import { Link } from "react-router-dom";
import botImg from "../assets/images/ChatBotIcon.png";

const Chatbot = () => {
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hello! How can I assist you today?" },
  ]);

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // ✅ backend status
  const [isBackendOnline, setIsBackendOnline] = useState(true);

  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // ✅ LIVE BACKEND STATUS CHECK (no refresh needed)
  useEffect(() => {
    const checkBackendStatus = async () => {
      try {
        await chatBotAPI("ping"); // lightweight call
        setIsBackendOnline(true);
      } catch (error) {
        setIsBackendOnline(false);
      }
    };

    // run once on load
    checkBackendStatus();

    // run every 5 seconds
    const intervalId = setInterval(checkBackendStatus, 5000);

    // cleanup
    return () => clearInterval(intervalId);
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage = input;

    setMessages((prev) => [...prev, { sender: "user", text: userMessage }]);
    setInput("");
    setIsTyping(true);

    setMessages((prev) => [...prev, { sender: "bot", text: "Typing..." }]);

    try {
      const response = await chatBotAPI(userMessage);

      // backend is reachable
      setIsBackendOnline(true);

      setMessages((prev) => {
        const updated = [...prev];
        updated.pop();
        return [...updated, { sender: "bot", text: response.data.answer }];
      });
    } catch (error) {
      console.error(error);

      // backend unreachable
      setIsBackendOnline(false);

      setMessages((prev) => {
        const updated = [...prev];
        updated.pop();
        return [...updated, { sender: "bot", text: "⚠️ Server error. Try again." }];
      });
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      <div className="chat-page-wrapper">
        <div className="chat-card">
          {/* Header */}
          <div className="chat-header-new">
            <div className="header-info">
              <span className="bot-icon">
                <img
                  src={botImg}
                  alt="Bot"
                  style={{ height: "38px", width: "38px" }}
                />
              </span>

              <div>
                <div className="bot-name">TravelSync AI</div>

                {/* ✅ LIVE STATUS */}
                <div className="status-indicator">
                  {isBackendOnline ? (
                    <>
                      online <GoDotFill className="dot-green" style={{fontSize:'14px'}} />
                    </>
                  ) : (
                    <>
                      offline <GoDotFill  style={{color:'orange',fontSize:'14px'}} />
                    </>
                  )}
                </div>
              </div>

              <div className="ms-auto">
                <Link to={"/"}>
                  <IoArrowBackCircleSharp
                    style={{ color: "#D32F2F", fontSize: "30px" }}
                  />
                </Link>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="chat-content">
            {messages.map((msg, i) => (
              <div key={i} className={`chat-bubble-wrapper ${msg.sender}`}>
                {msg.sender === "bot" && (
                  <img src={botImg} alt="Bot" className="chat-avatar" />
                )}
                <div className={`chat-bubble ${msg.sender}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Input */}
          <div className="chat-input-area">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Type in English or Malayalam..."
              disabled={isTyping}
            />
            <button
              className="send-btn"
              onClick={sendMessage}
              disabled={isTyping || !input.trim()}
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Chatbot;
