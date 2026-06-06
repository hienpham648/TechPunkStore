import React, { useState, useEffect, useRef } from 'react';
import axiosClient from '../../api/axiosClient';
import './ChatWidget.css';

// Simple markdown renderer: **bold**, bullet lists, newlines → HTML
const renderMarkdown = (text) => {
    if (!text) return '';
    // Escape HTML first
    let html = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    // Bold **text**
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

    // Convert line breaks to <br> first
    html = html.replace(/\n/g, '<br>');

    // Bullet points: lines starting with - or • or 🔹🔥💻💵📦
    html = html.replace(/<br>([-•])\s+/g, '<br>• ');

    return html;
};

const ChatWidget = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { text: "Xin chào! Tôi là **PunkAI**\n\nTôi có thể tư vấn sản phẩm công nghệ cao cấp dựa trên dữ liệu thực tế của cửa hàng. Bạn cần tìm sản phẩm nào?", isBot: true }
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const widgetRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Close when clicking outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (widgetRef.current && !widgetRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    const handleToggle = (e) => {
        e.stopPropagation();
        setIsOpen(prev => !prev);
    };

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMessage = { text: input, isBot: false };
        const history = messages.slice(-8).map((message) => ({
            role: message.isBot ? 'assistant' : 'user',
            content: message.text,
        }));

        setMessages(prev => [...prev, userMessage]);
        setInput("");
        setLoading(true);

        try {
            const response = await axiosClient.post('/ai/chat', { message: input, history });
            const botMessage = { text: response.data.response, isBot: true };
            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            console.error("AI Error:", error);
            setMessages(prev => [...prev, {
                text: "Xin lỗi, tôi gặp sự cố kết nối. Vui lòng thử lại sau!",
                isBot: true
            }]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="ai-chat-widget" ref={widgetRef}>
            {/* Chat Window - above the toggle button */}
            <div className={`ai-chat-window ${isOpen ? 'open' : ''}`}>
                <div className="ai-chat-header">
                    <div className="ai-chat-header-left">
                        <div className="ai-chat-avatar">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                        <div>
                            <h4>PunkAI Agent</h4>
                            <p>Tư vấn mua sắm thông minh</p>
                        </div>
                    </div>
                    <button
                        className="ai-chat-close-btn"
                        onClick={() => setIsOpen(false)}
                        title="Đóng"
                    >
                        <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                        </svg>
                    </button>
                </div>

                <div className="ai-chat-messages">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`ai-message ${msg.isBot ? 'bot' : 'user'}`}>
                            {msg.isBot && (
                                <div className="ai-message-avatar">AI</div>
                            )}
                            <div
                                className="ai-message-bubble"
                                dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.text) }}
                            />
                        </div>
                    ))}
                    {loading && (
                        <div className="ai-message bot">
                            <div className="ai-message-avatar">AI</div>
                            <div className="ai-message-bubble typing">
                                <span></span><span></span><span></span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <div className="ai-chat-input-area">
                    <input
                        type="text"
                        placeholder="Hỏi về sản phẩm, giá cả, tình trạng kho..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={loading}
                    />
                    <button onClick={handleSend} disabled={loading || !input.trim()} className="ai-send-btn">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="22" y1="2" x2="11" y2="13"></line>
                            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                        </svg>
                    </button>
                </div>
            </div>

            {/* FAB Toggle Button */}
            <button
                className={`ai-chat-fab ${isOpen ? 'active' : ''}`}
                onClick={handleToggle}
                title="Tư vấn AI"
            >
                {isOpen ? (
                    <svg viewBox="0 0 24 24" width="22" height="22">
                        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                    </svg>
                ) : (
                    <svg viewBox="0 0 24 24" width="26" height="26">
                        <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
                    </svg>
                )}
            </button>
        </div>
    );
};

export default ChatWidget;
