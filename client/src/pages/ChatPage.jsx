import { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import { useSelector } from "react-redux";

export default function ChatPage() {
  const { accessToken } = useSelector((state) => state.auth);
  const socketRef = useRef(null);
  const [inputValue, setInputValue] = useState("");
  const [messageValue, setMessageValue] = useState([]);
  const sendMessage = (event) => {
    event.preventDefault();
    socketRef.current.emit("message", {
      content: inputValue,
    });
    setMessageValue((prevMessage) => [
      ...prevMessage,
      { content: inputValue, outgoing: true },
    ]);
    setInputValue("");
  };
  useEffect(() => {
    if (!accessToken) {
      return undefined;
    }

    const socket = io({
      auth: { token: accessToken },
    });
    socketRef.current = socket;
    socket.on("message", (msg) => {
      setMessageValue((prevMessage) => [...prevMessage, msg]);
      console.log(msg);
    });
    socket.on("connect_error", (error) => {
      console.error("Socket connection failed:", error.message);
    });
    return () => {
      socketRef.current = null;
      socket.disconnect();
    };
  }, [accessToken]);
  return (
    <section className="chat-page">
      <div className="conversation-area">
        <div className="messages">
          {/* <div className="message incoming">{}</div> */}
          {messageValue.map((msg, index) => (
            <div
              key={index}
              className={`message ${msg.outgoing?"outgoing":"incoming"}`}
            >
              {msg.content}
            </div>
          ))}
        </div>
        <div className="input-area">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type a message.."
          />
          <button type="button" onClick={sendMessage}>
            Send
          </button>
        </div>
      </div>
    </section>
  );
}
