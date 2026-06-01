'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Send, Clock, Sparkles } from 'lucide-react';

interface ChatBoxProps {
  appointmentId: string;
  senderId: string;
  senderRole: 'customer' | 'admin';
  recipientName: string;
}

interface Message {
  _id: string;
  appointmentId: string;
  senderId: string;
  senderRole: 'customer' | 'admin';
  message: string;
  createdAt: string;
}

export default function ChatBox({ appointmentId, senderId, senderRole, recipientName }: ChatBoxProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchMessages = async (showLoading = false) => {
    if (showLoading) setLoading(true);
    try {
      const res = await fetch(`/api/chat?appointmentId=${appointmentId}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data || []);
      }
    } catch (err) {
      console.error('Error fetching chat messages:', err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  // Scroll to bottom helper
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Initial load and polling
  useEffect(() => {
    fetchMessages(true);

    const interval = setInterval(() => {
      fetchMessages(false);
    }, 4000);

    return () => clearInterval(interval);
  }, [appointmentId]);

  // Scroll to bottom when messages list updates
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          appointmentId,
          senderId,
          senderRole,
          message: newMessage.trim(),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => [...prev, data]);
        setNewMessage('');
      }
    } catch (err) {
      console.error('Error sending message:', err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-[500px] bg-cream/10 border border-beige/40 rounded-sm overflow-hidden shadow-sm">
      {/* Chat Header */}
      <div className="bg-cream border-b border-beige/35 px-4 py-3 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <div className="w-2.5 h-2.5 rounded-full bg-gold animate-pulse" />
          <span className="font-playfair text-xs tracking-wider uppercase text-charcoal/80">
            Chatting with <strong className="text-gold-dark font-semibold">{recipientName}</strong>
          </span>
        </div>
        <div className="flex items-center space-x-1.5 font-inter text-[9px] uppercase tracking-widest text-charcoal/40 font-medium">
          <Sparkles size={10} className="text-gold" />
          <span>Ritual Consultation</span>
        </div>
      </div>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white/50 backdrop-blur-2xs">
        {loading ? (
          <div className="flex justify-center items-center h-full text-charcoal/30 font-inter text-[10px] uppercase tracking-widest">
            <span>Synchronizing messages...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col justify-center items-center h-full text-center space-y-2 p-6">
            <span className="font-playfair text-sm text-charcoal/40 italic">No messages yet</span>
            <p className="font-cormorant text-xs text-charcoal/50 max-w-xs">
              Initiate the consultation by sending a message below.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderRole === senderRole;
            return (
              <div
                key={msg._id}
                className={`flex flex-col max-w-[80%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
              >
                <div
                  className={`px-4 py-2.5 rounded-sm font-inter text-xs leading-relaxed shadow-3xs transition-all duration-300 ${
                    isMe
                      ? 'bg-charcoal text-white rounded-br-none border border-charcoal'
                      : 'bg-cream text-charcoal rounded-bl-none border border-beige/30'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.message}</p>
                </div>
                <span className="flex items-center text-[8px] text-charcoal/40 uppercase tracking-widest mt-1">
                  <Clock size={8} className="mr-1" />
                  {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input Footer */}
      <form onSubmit={handleSendMessage} className="border-t border-beige/35 p-3 bg-white flex items-center space-x-2">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder={`Type your reply to ${recipientName}...`}
          disabled={sending}
          className="flex-grow px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs focus:outline-none focus:border-gold placeholder-charcoal/30 bg-cream/10 text-charcoal/80"
        />
        <button
          type="submit"
          disabled={sending || !newMessage.trim()}
          className="bg-charcoal hover:bg-gold text-white p-2.5 rounded-sm transition-colors duration-300 shadow-3xs cursor-pointer disabled:opacity-40 disabled:hover:bg-charcoal"
        >
          <Send size={14} />
        </button>
      </form>
    </div>
  );
}
