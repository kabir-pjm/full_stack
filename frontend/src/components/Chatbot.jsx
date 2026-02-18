import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'bot', text: 'Hi! 👋 I\'m the Hostel Policy Assistant. Ask me anything about hostel rules, timings, fees, or policies.' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = async () => {
        if (!input.trim() || loading) return;

        const question = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: question }]);
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const config = { headers: { 'x-auth-token': token, 'Content-Type': 'application/json' } };
            const res = await axios.post('http://localhost:5000/api/chat', { question }, config);

            setMessages(prev => [...prev, {
                role: 'bot',
                text: res.data.answer,
                sources: res.data.sources
            }]);
        } catch (err) {
            setMessages(prev => [...prev, {
                role: 'bot',
                text: 'Sorry, I encountered an error. Please try again later.'
            }]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <>
            {/* FAB Button */}
            <button
                className={`chatbot-fab ${isOpen ? 'active' : ''}`}
                onClick={() => setIsOpen(!isOpen)}
                title="Policy Chatbot"
            >
                {isOpen ? '✕' : '💬'}
            </button>

            {/* Chat Window */}
            {isOpen && (
                <div className="chatbot-window">
                    <div className="chatbot-header">
                        <div className="chatbot-header-info">
                            <span className="chatbot-avatar">🤖</span>
                            <div>
                                <h4>Policy Assistant</h4>
                                <span className="chatbot-status">RAG-Powered • Online</span>
                            </div>
                        </div>
                        <button className="chatbot-close" onClick={() => setIsOpen(false)}>✕</button>
                    </div>

                    <div className="chatbot-messages">
                        {messages.map((msg, i) => (
                            <div key={i} className={`chat-message ${msg.role}`}>
                                {msg.role === 'bot' && <span className="chat-avatar">🤖</span>}
                                <div className="chat-bubble">
                                    <p>{msg.text}</p>
                                    {msg.sources && msg.sources.length > 0 && (
                                        <div className="chat-sources">
                                            <small><strong>📚 Sources:</strong></small>
                                            {msg.sources.map((s, j) => (
                                                <small key={j} className="source-item">
                                                    [{s.category}] {s.rule.substring(0, 60)}... ({s.relevance})
                                                </small>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                {msg.role === 'user' && <span className="chat-avatar">👤</span>}
                            </div>
                        ))}
                        {loading && (
                            <div className="chat-message bot">
                                <span className="chat-avatar">🤖</span>
                                <div className="chat-bubble thinking">
                                    <div className="thinking-dots">
                                        <span></span><span></span><span></span>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="chatbot-input">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask about hostel policies..."
                            disabled={loading}
                        />
                        <button onClick={sendMessage} disabled={loading || !input.trim()} className="send-btn">
                            ➤
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default Chatbot;
