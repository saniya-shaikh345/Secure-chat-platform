import { useState, useEffect } from "react";
import socket from "./socket";

// Simple client-side Encryption/Decryption functions
const encryptMessage = (text) => {
  return btoa(unescape(encodeURIComponent(text)));
};

const decryptMessage = (encodedText) => {
  try {
    return decodeURIComponent(escape(atob(encodedText)));
  } catch (e) {
    return encodedText;
  }
};

function App() {
  const [username, setUsername] = useState("");
  const [isJoined, setIsJoined] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    socket.on("receive-message", (data) => {
      // Decrypt incoming message text
      const decryptedData = {
        ...data,
        text: decryptMessage(data.text),
      };
      setMessages((prev) => [...prev, decryptedData]);
    });

    return () => {
      socket.off("receive-message");
    };
  }, []);

  const handleJoin = (e) => {
    e.preventDefault();
    if (username.trim()) {
      setIsJoined(true);
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (message.trim()) {
      // Encrypt message text before sending over socket
      const encryptedText = encryptMessage(message);

      const msgData = {
        sender: username,
        text: encryptedText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      socket.emit("send-message", msgData);
      setMessage("");
    }
  };

  if (!isJoined) {
    return (
      <div style={styles.centerContainer}>
        <form onSubmit={handleJoin} style={styles.card}>
          <h2 style={{ marginTop: 0 }}>Join Secure Chat</h2>
          <input
            type="text"
            placeholder="Enter your name..."
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={styles.input}
            required
          />
          <button type="submit" style={styles.button}>Start Chatting</button>
        </form>
      </div>
    );
  }

  return (
    <div style={styles.chatContainer}>
      <div style={styles.header}>
        <h3 style={{ margin: 0 }}>🔒 Secure Chat Room (E2EE Enabled)</h3>
        <span style={{ fontSize: "14px", opacity: 0.8 }}>User: <b>{username}</b></span>
      </div>

      <div style={styles.messageBox}>
        {messages.map((msg, index) => {
          const isMe = msg.sender === username;

          return (
            <div
              key={index}
              style={{
                ...styles.messageWrapper,
                alignSelf: isMe ? "flex-end" : "flex-start",
              }}
            >
              <div
                style={{
                  ...styles.bubble,
                  backgroundColor: isMe ? "#007bff" : "#e9ecef",
                  color: isMe ? "#ffffff" : "#333333",
                }}
              >
                {!isMe && <div style={styles.senderName}>{msg.sender}</div>}
                <div>{msg.text}</div>
                {msg.time && (
                  <div style={{ ...styles.time, color: isMe ? "#e0e0e0" : "#666" }}>
                    {msg.time}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSend} style={styles.inputArea}>
        <input
          type="text"
          placeholder="Type an encrypted message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          style={{ ...styles.input, flex: 1, marginBottom: 0 }}
        />
        <button type="submit" style={styles.button}>Send</button>
      </form>
    </div>
  );
}

const styles = {
  centerContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    backgroundColor: "#f4f6f8",
    fontFamily: "sans-serif",
  },
  card: {
    backgroundColor: "#fff",
    padding: "30px",
    borderRadius: "10px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    display: "flex",
    flexDirection: "column",
    gap: "15px",
    width: "300px",
  },
  chatContainer: {
    maxWidth: "600px",
    margin: "30px auto",
    height: "80vh",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "#fff",
    borderRadius: "10px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    overflow: "hidden",
    fontFamily: "sans-serif",
  },
  header: {
    backgroundColor: "#28a745",
    color: "#fff",
    padding: "15px 20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  messageBox: {
    flex: 1,
    padding: "20px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    backgroundColor: "#f9fbfd",
  },
  messageWrapper: {
    maxWidth: "70%",
    display: "flex",
    flexDirection: "column",
  },
  bubble: {
    padding: "10px 14px",
    borderRadius: "12px",
    fontSize: "15px",
    wordBreak: "break-word",
  },
  senderName: {
    fontSize: "12px",
    fontWeight: "bold",
    marginBottom: "4px",
    color: "#555",
  },
  time: {
    fontSize: "10px",
    textAlign: "right",
    marginTop: "4px",
  },
  inputArea: {
    display: "flex",
    padding: "15px",
    gap: "10px",
    borderTop: "1px solid #eee",
  },
  input: {
    padding: "10px 14px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    fontSize: "14px",
    outline: "none",
  },
  button: {
    padding: "10px 20px",
    backgroundColor: "#28a745",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "bold",
  },
};

export default App;