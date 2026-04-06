'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showChannelSelect, setShowChannelSelect] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [deviceId, setDeviceId] = useState(null);
  const [currentSkill, setCurrentSkill] = useState('Lead Capture');
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const hasInitialized = useRef(false);

  const focusInput = useCallback(() => {
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }, []);

  // Initialize device ID
  useEffect(() => {
    const storedDeviceId = localStorage.getItem('ednxt_device_id');
    if (storedDeviceId) {
      setDeviceId(storedDeviceId);
    } else {
      const newDeviceId = crypto.randomUUID();
      localStorage.setItem('ednxt_device_id', newDeviceId);
      setDeviceId(newDeviceId);
    }
  }, []);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && !showChannelSelect && !isLoading) {
      focusInput();
    }
  }, [isOpen, showChannelSelect, isLoading, focusInput]);

  // Listen for openChat event
  useEffect(() => {
    const handleOpenChat = () => {
      setShowChannelSelect(true);
      setIsOpen(true);
    };

    window.addEventListener('openChat', handleOpenChat);
    return () => window.removeEventListener('openChat', handleOpenChat);
  }, []);

  // Track events
  const trackEvent = useCallback(
    async (eventType) => {
      try {
        await fetch('/api/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event_type: eventType,
            device_id: deviceId,
            session_id: sessionId,
          }),
        });
      } catch (err) {
        console.error('Error tracking event:', err);
      }
    },
    [deviceId, sessionId]
  );

  // Send initial message on chat open
  const initializeChat = useCallback(async () => {
    if (!deviceId || hasInitialized.current) return;

    hasInitialized.current = true;
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: '',
          device_id: deviceId,
        }),
      });

      if (!response.ok) throw new Error('Failed to start chat');

      const data = await response.json();
      setSessionId(data.session_id);
      if (data.skill) {
        setCurrentSkill(data.skill);
      }

      if (data.response) {
        setMessages([
          {
            id: Date.now(),
            text: data.response,
            sender: 'bot',
            paymentLink: data.payment_link,
            suggestions: data.suggestions || [],
          },
        ]);
      }

      trackEvent('chat_opened');
    } catch (err) {
      console.error('Error initializing chat:', err);
      setError('Failed to start chat. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [deviceId, trackEvent]);

  // Handle channel selection
  const handleChannelSelect = (channel) => {
    if (channel === 'chat') {
      setShowChannelSelect(false);
      initializeChat();
      focusInput();
    } else if (channel === 'whatsapp') {
      window.open('https://wa.me/919999999999', '_blank');
      setShowChannelSelect(false);
      setIsOpen(false);
    }
  };

  // Send message
  const handleSendMessage = useCallback(async (messageOverride = null) => {
    const nextMessage = typeof messageOverride === 'string' ? messageOverride : inputValue;
    if (!nextMessage.trim() || !deviceId || !sessionId) return;

    const userMessage = nextMessage.trim();
    if (typeof messageOverride !== 'string') {
      setInputValue('');
    } else {
      setInputValue('');
    }
    setError(null);

    // Add user message to chat
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        text: userMessage,
        sender: 'user',
      },
    ]);

    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          device_id: deviceId,
          session_id: sessionId,
        }),
      });

      if (!response.ok) throw new Error('Failed to send message');

      const data = await response.json();

      // Update skill if changed
      if (data.skill) {
        setCurrentSkill(data.skill);
      }

      // Add bot response
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: data.response,
          sender: 'bot',
          paymentLink: data.payment_link,
          suggestions: data.suggestions || [],
        },
      ]);

      trackEvent('message_sent');
    } catch (err) {
      console.error('Error sending message:', err);
      setError('Something went wrong, please try again');
    } finally {
      setIsLoading(false);
    }
  }, [inputValue, deviceId, sessionId, trackEvent]);

  // SVG Chat Icon
  const ChatIcon = () => (
    <svg
      className="w-6 h-6"
      fill="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z" />
    </svg>
  );

  // Close Icon
  const CloseIcon = () => (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );

  // Send Icon
  const SendIcon = () => (
    <svg
      className="w-5 h-5"
      fill="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M16.6915026,12.4744748 L3.50612381,13.2599618 C3.19218622,13.2599618 3.03521743,13.4170592 3.03521743,13.5741566 L1.15159189,20.0151496 C0.8376543,20.8006365 0.99,21.89 1.77946707,22.52 C2.41,22.99 3.50612381,23.1 4.13399899,22.8429026 L21.714504,14.0454487 C22.6563168,13.5741566 23.1272231,12.6315722 22.9702544,11.6889879 L4.13399899,1.16951903 C3.50612381,-0.0151495701 2.40987166,-0.0151495701 1.77946707,0.52143394 C0.994623095,1.16951903 0.837654326,2.10604706 1.15159189,2.89153395 L3.03521743,9.33252695 C3.03521743,9.48962431 3.19218622,9.64672168 3.50612381,9.64672168 L16.6915026,10.4322086 C16.6915026,10.4322086 17.1624089,10.4322086 17.1624089,9.99788954 L17.1624089,11.1255457 C17.1624089,11.5968377 16.6915026,12.4744748 16.6915026,12.4744748 Z" />
    </svg>
  );

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Chat Button */}
      {!isOpen && (
        <button
          onClick={() => {
            setShowChannelSelect(true);
            setIsOpen(true);
          }}
          className="w-14 h-14 bg-blue-600 hover:bg-blue-700 rounded-full shadow-lg flex items-center justify-center text-white transition-all duration-300 animate-pulse hover:animate-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          aria-label="Open chat"
        >
          <ChatIcon />
        </button>
      )}

      {/* Channel Selection Modal */}
      {showChannelSelect && isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-sm mx-4">
            <h2 className="text-xl font-bold text-gray-800 mb-4">How would you like to chat?</h2>
            <div className="space-y-3">
              <button
                onClick={() => handleChannelSelect('chat')}
                className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
              >
                Chat Here
              </button>
              <button
                onClick={() => handleChannelSelect('whatsapp')}
                className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-medium"
              >
                Continue on WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Chat Panel */}
      {isOpen && !showChannelSelect && (
        <div className="absolute bottom-0 right-0 w-96 h-screen max-h-[600px] bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg">EdNxt Admissions</h3>
              <p className="text-xs text-blue-100 mt-1">
                Current: <span className="font-semibold">{currentSkill}</span>
              </p>
            </div>
            <button
              onClick={() => {
                setIsOpen(false);
                setShowChannelSelect(false);
                setMessages([]);
                setSessionId(null);
                setInputValue('');
                setError(null);
                setCurrentSkill('Lead Capture');
                hasInitialized.current = false;
              }}
              className="text-white hover:bg-white/20 p-2 rounded-full transition-colors focus:outline-none"
              aria-label="Close chat"
            >
              <CloseIcon />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.length === 0 && !isLoading && (
              <div className="text-center text-gray-400 mt-8">
                <p className="text-sm">Start a conversation...</p>
              </div>
            )}

            {messages.map((message, index) => {
              const isLastBotMessage =
                message.sender === 'bot' &&
                index === messages.map((m) => m.sender).lastIndexOf('bot');

              return (
                <div key={message.id}>
                  <div
                    className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] px-4 py-3 rounded-2xl shadow-sm ${
                        message.sender === 'user'
                          ? 'bg-blue-600 text-white rounded-br-md'
                          : 'bg-white text-gray-800 rounded-bl-md border border-gray-200'
                      }`}
                    >
                      <div className="text-sm leading-6 whitespace-pre-wrap break-words">
                        {message.text}
                      </div>

                      {/* Payment Button */}
                      {message.paymentLink && message.sender === 'bot' && (
                        <button
                          onClick={() => window.open(message.paymentLink, '_blank', 'noopener,noreferrer')}
                          className="mt-2 w-full bg-green-600 hover:bg-green-700 text-white text-sm py-2 rounded transition-colors font-medium"
                        >
                          Pay Now
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Suggestion Chips — only on the latest bot message */}
                  {isLastBotMessage && message.suggestions?.length > 0 && !isLoading && (
                    <div className="flex flex-wrap gap-2 mt-2 ml-1">
                      {message.suggestions.map((chip, i) => (
                        <button
                          key={i}
                          onClick={() => handleSendMessage(chip)}
                          className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-full hover:bg-blue-100 hover:border-blue-300 transition-colors cursor-pointer"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-300 text-gray-800 px-4 py-2 rounded-lg rounded-bl-none flex items-center space-x-2">
                  <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="flex justify-center">
                <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg text-sm">
                  {error}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-200 p-4 bg-white">
            <div className="flex gap-2">
              <input
                type="text"
                ref={inputRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Type your message..."
                disabled={isLoading}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed text-sm"
              />
              <button
                onClick={handleSendMessage}
                disabled={isLoading || !inputValue.trim()}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white p-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Send message"
              >
                <SendIcon />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatWidget;
