// src/useWebSocket.js
import { useState, useEffect } from 'react';

const useWebSocket = (url) => {
  const [ws, setWs] = useState(null);
  const [messages, setMessages] = useState([]);
  const [currentMessage, setCurrentMessage] = useState('');

  useEffect(() => {
    const socket = new WebSocket(url);
    socket.onopen = () => {
      console.log('WebSocket connected');
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setMessages((prevMessages) => [...prevMessages, { message: data.message }]);
    };

    socket.onclose = () => {
      console.log('WebSocket disconnected');
    };

    setWs(socket);

    return () => {
      socket.close();
    };
  }, [url]);

  const sendMessage = () => {
    if (ws && currentMessage) {
      ws.send(currentMessage);
      setMessages((prevMessages) => [...prevMessages, { message: currentMessage }]);
      setCurrentMessage('');
    }
  };

  return { messages, currentMessage, setCurrentMessage, sendMessage };
};

export default useWebSocket;
