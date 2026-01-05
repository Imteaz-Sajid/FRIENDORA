import React, { useContext, useEffect, useRef, useState } from "react";
import { SocketContext } from "../contexts/SocketContext";
import { AuthContext } from "../AuthContext";
import API, { messagesAPI } from "../api";
import "./PrivateChat.css";

// Props: otherUserId, otherUsername
export default function PrivateChat({ otherUserId, otherUsername }) {
  const { socket } = useContext(SocketContext);
  const { user } = useContext(AuthContext);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [nicknames, setNicknames] = useState({});
  const [showNicknameModal, setShowNicknameModal] = useState(false);
  const [nickInput, setNickInput] = useState("");
  const boxRef = useRef(null);

  useEffect(() => {
    if (!socket) return;

    const handleIncoming = (msg) => {
      const uid = user?.id || user?._id;
      if (!uid) return;

      const isRelevant =
        (String(msg.fromUserId) === String(otherUserId) &&
          String(msg.toUserId) === String(uid)) ||
        (String(msg.fromUserId) === String(uid) &&
          String(msg.toUserId) === String(otherUserId));

      if (!isRelevant) return;

      setMessages((prev) => {
        if (msg._id) {
          const idx = prev.findIndex(
            (x) => !x._id && x.timestamp === new Date(msg.timestamp).getTime()
          );
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = {
              ...msg,
              timestamp: new Date(msg.timestamp).getTime(),
            };
            return copy;
          }
        }

        return [
          ...prev,
          {
            ...msg,
            timestamp: msg.timestamp
              ? new Date(msg.timestamp).getTime()
              : Date.now(),
          },
        ];
      });
    };

    const handleReaction = (updatedMsg) => {
      if (!updatedMsg || !updatedMsg._id) return;
      setMessages((prev) =>
        prev.map((m) =>
          String(m._id) === String(updatedMsg._id)
            ? { ...m, reactions: updatedMsg.reactions }
            : m
        )
      );
    };

    socket.on("private_message", handleIncoming);
    socket.on("message_reaction", handleReaction);

    return () => {
      socket.off("private_message", handleIncoming);
      socket.off("message_reaction", handleReaction);
    };
  }, [socket, otherUserId, user]);

  // Load conversation history once on mount
  useEffect(() => {
    const load = async () => {
      const uid = user?.id || user?._id;
      if (!uid) return;
      try {
        const res = await API.get(
          `/messages/conversation?user1=${uid}&user2=${otherUserId}`
        );
        const msgs = res.data.messages || [];
        const normalized = msgs.map((m) => ({
          ...m,
          timestamp: m.timestamp ? new Date(m.timestamp).getTime() : Date.now(),
        }));
        setMessages(normalized);
      } catch (e) {
        console.error("Failed to load conversation", e);
      }
    };

    load();
  }, [otherUserId, user]);

  const doSearch = async () => {
    const uid = user?.id || user?._id;
    if (!uid || !searchQuery || searchQuery.trim().length === 0) return;
    setIsSearching(true);
    try {
      const res = await messagesAPI.search(
        searchQuery.trim(),
        uid,
        otherUserId
      );
      const msgs = res.data.messages || [];
      const normalized = msgs.map((m) => ({
        ...m,
        timestamp: m.timestamp ? new Date(m.timestamp).getTime() : Date.now(),
      }));
      setMessages(normalized);
    } catch (e) {
      console.error("Message search failed", e);
    } finally {
      setIsSearching(false);
    }
  };

  const clearSearch = async () => {
    setSearchQuery("");
    // reload conversation
    try {
      const uid = user?.id || user?._id;
      if (!uid) return;
      const res = await API.get(
        `/messages/conversation?user1=${uid}&user2=${otherUserId}`
      );
      const msgs = res.data.messages || [];
      const normalized = msgs.map((m) => ({
        ...m,
        timestamp: m.timestamp ? new Date(m.timestamp).getTime() : Date.now(),
      }));
      setMessages(normalized);
    } catch (e) {
      console.error("Failed to reload conversation", e);
    }
  };

  const toggleLove = (message) => {
    const uid = user?.id || user?._id;
    if (!uid || !socket) return;
    const messageId = message._id;
    if (!messageId) return; // only react to persisted messages
    // emit reaction toggle
    socket.emit("message_reaction", { messageId, userId: uid, type: "love" });
    // optimistic UI: toggle locally
    setMessages((prev) =>
      prev.map((m) => {
        if (String(m._id) === String(messageId)) {
          const reactions = m.reactions ? [...m.reactions] : [];
          const existing = reactions.findIndex(
            (r) => String(r.userId) === String(uid) && r.type === "love"
          );
          if (existing >= 0) reactions.splice(existing, 1);
          else reactions.push({ userId: uid, type: "love" });
          return { ...m, reactions };
        }
        return m;
      })
    );
  };

  const onKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const send = async () => {
    const uid = user?.id || user?._id;
    if (!uid) return;
    if (!text || text.trim().length === 0) return;

    const trimmed = text.trim();
    const tempId = `tmp-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const optimistic = {
      _id: tempId,
      fromUserId: uid,
      toUserId: otherUserId,
      message: trimmed,
      timestamp: Date.now(),
      reactions: [],
    };

    // optimistic UI
    setMessages((prev) => [...prev, optimistic]);
    setText("");

    const payload = {
      fromUserId: uid,
      toUserId: otherUserId,
      message: trimmed,
      timestamp: new Date().toISOString(),
    };

    try {
      if (socket) {
        socket.emit("private_message", payload);
      } else {
        // fallback to API persist if socket not available
        await API.post("/messages", {
          fromUserId: uid,
          toUserId: otherUserId,
          message: trimmed,
        });
      }
    } catch (e) {
      console.error("Failed to send message", e);
    }
  };

  // nickname feature removed: editNickname is no-op
  const editNickname = () => {
    const current = nicknames[otherUserId] || "";
    setNickInput(current);
    setShowNicknameModal(true);
  };

  const saveNickname = () => {
    const next = { ...nicknames };
    if (nickInput && nickInput.trim().length > 0)
      next[otherUserId] = nickInput.trim();
    else delete next[otherUserId];
    setNicknames(next);
    try {
      localStorage.setItem("fr_nicknames", JSON.stringify(next));
    } catch (e) {
      console.error("Failed to save nickname", e);
    }
    setShowNicknameModal(false);
  };

  const displayName = nicknames[otherUserId] || otherUsername || otherUserId;

  return (
    <div className="private-chat-root">
      <div className="pc-header">
        <div className="pc-header-left">
          <span className="pc-name">Chat with {displayName}</span>
          <button
            className="pc-edit-btn"
            title="Set nickname for this user"
            onClick={editNickname}
            aria-label="Edit nickname"
          >
            ✏️
          </button>
        </div>
        <div className="pc-header-right">
          <input
            type="search"
            className="pc-search-input"
            placeholder="Search messages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") doSearch();
            }}
            aria-label="Search messages"
          />
          <button
            className="pc-search-btn"
            onClick={doSearch}
            disabled={isSearching || !searchQuery}
          >
            {isSearching ? "Searching..." : "Search"}
          </button>
          <button
            className="pc-clear-search-btn"
            onClick={clearSearch}
            disabled={!searchQuery}
            title="Clear search"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="pc-messages" ref={boxRef}>
        {messages.map((m, i) => {
          const uid = user?.id || user?._id;
          const mine = String(m.fromUserId) === String(uid);
          const reactions = m.reactions || [];
          const loveCount = reactions.filter((r) => r.type === "love").length;
          const iLoved = reactions.some(
            (r) => String(r.userId) === String(uid) && r.type === "love"
          );
          const senderDisplay = mine
            ? user?.username || user?.firstName || "You"
            : nicknames[m.fromUserId] || otherUsername || otherUserId;

          return (
            <div
              key={m._id || i}
              className={"pc-message " + (mine ? "mine" : "theirs")}
              onDoubleClick={() => toggleLove(m)}
            >
              <div className="pc-sender">{senderDisplay}</div>
              <div className="pc-text">{m.message}</div>
              {loveCount > 0 && (
                <div className="pc-reaction-badge">
                  <span
                    className={"pc-reaction-emoji " + (iLoved ? "loved" : "")}
                  >
                    ❤️
                  </span>
                  {loveCount > 1 && (
                    <span className="pc-reaction-count">{loveCount}</span>
                  )}
                </div>
              )}
              <div className="pc-time">
                {new Date(m.timestamp).toLocaleTimeString()}
              </div>
            </div>
          );
        })}
      </div>
      <div className="pc-input">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKey}
          placeholder="Type a message..."
        />
        <button onClick={send}>Send</button>
      </div>
      {showNicknameModal && (
        <div
          className="pc-nickname-modal-backdrop"
          onClick={() => setShowNicknameModal(false)}
        >
          <div
            className="pc-nickname-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <h3>Set nickname</h3>
            <input
              className="pc-nickname-input"
              value={nickInput}
              onChange={(e) => setNickInput(e.target.value)}
              placeholder="Enter a nickname (leave empty to clear)"
            />
            <div className="pc-nickname-actions">
              <button onClick={saveNickname}>Save</button>
              <button onClick={() => setShowNicknameModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
