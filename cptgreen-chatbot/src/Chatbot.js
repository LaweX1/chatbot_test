// export default Chatbot;

import React, { useState, useEffect, useRef } from "react";
import "./App.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faTrash } from "@fortawesome/free-solid-svg-icons";

const Chatbot = ({ width, height, messagesHeight, inputHeight }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [socket, setSocket] = useState(null);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const textareaRef = useRef(null);
  const messagesContainerRef = useRef(null);

  useEffect(() => {
    const connectWebSocket = () => {
      const ws = new WebSocket("*****");

      ws.onopen = () => {
        setSocket(ws);
      };

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        setMessages((prevMessages) => [...prevMessages, { sender: "bot", text: data.message }]);
        setIsBotTyping(false);
      };

      ws.onerror = (error) => {
        console.error("WebSocket error:", error);
      };

      ws.onclose = () => {
        setSocket(null);
        setTimeout(connectWebSocket, 3000);
      };

      return ws;
    };

    const ws = connectWebSocket();
    return () => {
      ws.close();
    };
  }, []);

  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Handle input changes
  const handleInputChange = (e) => {
    let value = e.target.value;

    // If the input is empty and the user is trying to enter spaces, remove them
    if (value.trim() === "") {
      value = ""; // Prevent spaces if input is empty
    }

    setInput(value);
  };

  // Handle key down events
  const handleKeyDown = (e) => {
    if (e.key === " " && !input.trim()) {
      e.preventDefault(); // Prevent space if the input is empty
    }

    if (e.key === "Enter" && !e.shiftKey && input.trim()) {
      e.preventDefault();
      sendMessage();
    }
  };

  const sendMessage = () => {
    if (!input.trim() || !socket) return;
    setMessages((prevMessages) => [...prevMessages, { sender: "user", text: input }]);
    socket.send(input);
    setIsBotTyping(true);
    setInput("");
  };

  return (
    <div className="chatbot-container" style={{ width, height }}>
      <div ref={messagesContainerRef} className="messages-container" style={{ height: messagesHeight }}>
        {messages.map((msg, index) => (
          <div key={index} className={msg.sender === "user" ? "user-bubble" : "bot-bubble"}>
            {msg.sender !== "user" && <span className="sender">Cpt Green:</span>}
            <p>{msg.text}</p>
          </div>
        ))}
        {isBotTyping && !input && (
          <div className="typing-indicator">
            <span>Cpt Green is typing</span>
            <span className="dots">
              <span className="dot">.</span>
              <span className="dot">.</span>
              <span className="dot">.</span>
            </span>
          </div>
        )}
      </div>

      <div className="input-section">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Please Type your message..."
          className="message-input"
          rows="1"
        />
        <div className="button-row">
          <button onClick={sendMessage} className="icon-btn send-btn" disabled={!input.trim()}>
            <FontAwesomeIcon icon={faCheck} />
          </button>
          <button onClick={() => setMessages([])} className="icon-btn clear-btn" disabled={messages.length === 0}>
            <FontAwesomeIcon icon={faTrash} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
