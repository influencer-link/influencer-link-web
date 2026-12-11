"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { DealMessageDto } from "@/lib/influencer-api";
import { API_BASE_URL } from "@/lib/api";

type SenderRole = "BRAND" | "INFLUENCER" | "ADMIN";
type Role = "brand" | "influencer";

interface TypingUser {
  userId: string;
  role: SenderRole;
  isTyping: boolean;
}

interface OnlineUser {
  userId: string;
  role: SenderRole;
  online: boolean;
}

export function useDealSocket({
  dealId,
  role,
  initialMessages,
  token,
}: {
  dealId: string;
  role: Role;
  initialMessages: DealMessageDto[];
  token: string;
}) {
  const socketRef = useRef<Socket | null>(null);
  const [messages, setMessages] = useState<DealMessageDto[]>(initialMessages);
  const [connected, setConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingUser, setTypingUser] = useState<TypingUser | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const messageMapRef = useRef<Set<string>>(new Set());
  const initializedRef = useRef(false);

  // Initialize with first set of messages from deal
  useEffect(() => {
    console.log("Socket hook: initialMessages changed", {
      length: initialMessages.length,
      dealId,
      initialized: initializedRef.current,
    });

    if (initialMessages.length > 0 && !initializedRef.current) {
      console.log("Socket hook: Setting initial messages", initialMessages.length);
      setMessages(initialMessages);
      messageMapRef.current.clear();
      initialMessages.forEach((m) => {
        messageMapRef.current.add(m.id);
      });
      initializedRef.current = true;
    }
  }, [dealId, initialMessages.length]);

  const sendMessage = useCallback(
    async (body: string, attachment?: { url: string; mimeType: string; bytes: number }) => {
      if (!socketRef.current || !socketRef.current.connected) {
        console.error("Socket not connected");
        return;
      }

      const clientMessageId = `${Date.now()}-${Math.random()}`;

      // Optimistic insert
      const optimisticMessage: DealMessageDto = {
        id: clientMessageId,
        senderRole: role === "brand" ? "BRAND" : "INFLUENCER",
        body,
        isSystem: false,
        attachmentUrl: attachment?.url || null,
        attachmentMimeType: attachment?.mimeType || null,
        attachmentBytes: attachment?.bytes || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, optimisticMessage]);
      messageMapRef.current.add(clientMessageId);

      socketRef.current.emit(
        "send-message",
        {
          dealId,
          body,
          clientMessageId,
          attachmentUrl: attachment?.url,
          attachmentMimeType: attachment?.mimeType,
          attachmentBytes: attachment?.bytes,
        },
        (ack: any) => {
          if (ack?.error) {
            // Remove optimistic message on error
            setMessages((prev) => prev.filter((m) => m.id !== clientMessageId));
            messageMapRef.current.delete(clientMessageId);
          } else if (ack?.messageId) {
            // Replace client ID with server ID
            setMessages((prev) =>
              prev.map((m) =>
                m.id === clientMessageId ? { ...m, id: ack.messageId } : m,
              ),
            );
            messageMapRef.current.delete(clientMessageId);
            messageMapRef.current.add(ack.messageId);
          }
        },
      );
    },
    [dealId, role],
  );

  const sendFile = useCallback(
    async (file: File): Promise<void> => {
      const endpoint =
        role === "brand"
          ? `/api/brands/deals/${dealId}/upload-attachment`
          : `/api/influencers/deals/${dealId}/upload-attachment`;

      const formData = new FormData();
      formData.append("file", file);

      try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });

        if (!response.ok) {
          throw new Error("Upload failed");
        }

        const result = await response.json();
        const { attachmentUrl, attachmentMimeType, attachmentBytes } = result.data;

        await sendMessage("", {
          url: attachmentUrl,
          mimeType: attachmentMimeType,
          bytes: attachmentBytes,
        });
      } catch (error) {
        console.error("File upload error:", error);
        throw error;
      }
    },
    [dealId, role, token, sendMessage],
  );

  const emitTyping = useCallback(
    (isTyping: boolean) => {
      if (!socketRef.current || !socketRef.current.connected) return;
      socketRef.current.emit("typing", { dealId, isTyping });
    },
    [dealId],
  );

  // Initialize socket connection
  useEffect(() => {
    // Skip connection if token is not available
    if (!token || token.trim() === "") {
      console.log("Socket: No token available, skipping connection");
      setConnected(false);
      return;
    }

    console.log("Socket: Connecting to", API_BASE_URL, "with dealId:", dealId);

    const socket = io(API_BASE_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    socket.on("connect", () => {
      console.log("Socket: Connected");
      setConnected(true);
      socket.emit("join-deal", { dealId }, (ack: any) => {
        if (ack?.error) {
          console.warn("Socket: Failed to join deal room:", ack.error);
          setConnected(false);
        } else {
          console.log("Socket: Joined deal room");
        }
      });
    });

    socket.on("connect_error", (error: any) => {
      console.warn("Socket: Connection error:", error?.message || error);
      setConnected(false);
    });

    socket.on("disconnect", () => {
      setConnected(false);
      setIsTyping(false);
      setTypingUser(null);
    });

    socket.on("new-message", (payload: DealMessageDto) => {
      if (messageMapRef.current.has(payload.id)) return;
      if (payload.clientMessageId && messageMapRef.current.has(payload.clientMessageId)) {
        // Replace optimistic with server version
        setMessages((prev) =>
          prev.map((m) =>
            m.id === payload.clientMessageId
              ? {
                  ...payload,
                  clientMessageId: undefined,
                }
              : m,
          ),
        );
        messageMapRef.current.delete(payload.clientMessageId as string);
      } else {
        setMessages((prev) => [...prev, payload]);
      }
      messageMapRef.current.add(payload.id);
    });

    socket.on("typing", (payload: TypingUser) => {
      setTypingUser(payload);
      setIsTyping(payload.isTyping);

      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

      if (payload.isTyping) {
        typingTimeoutRef.current = setTimeout(() => {
          setIsTyping(false);
          setTypingUser(null);
        }, 4000);
      }
    });

    socket.on("presence-update", (payload: OnlineUser) => {
      setOnlineUsers((prev) => {
        const filtered = prev.filter((u) => u.userId !== payload.userId);
        if (payload.online) {
          return [...filtered, payload];
        }
        return filtered;
      });
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [dealId, token, role]);

  return {
    messages,
    setMessages,
    connected,
    isTyping,
    typingUser,
    onlineUsers,
    sendMessage,
    sendFile,
    emitTyping,
  };
}
