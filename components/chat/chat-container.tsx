'use client';

import { useEffect, useRef, useState } from 'react';
import { ChatMessage, ChatMessageProps } from './chat-message';
import { ChatInput, ChatInputProps } from './chat-input';
import { motion } from 'framer-motion';
import { Sparkles, RotateCcw } from 'lucide-react';

export interface ChatContainerProps {
  onSendMessage: (content: string) => Promise<string>;
  title?: string;
  subtitle?: string;
  headerIcon?: React.ReactNode;
  emptyStateIcon?: React.ReactNode;
  emptyStateTitle?: string;
  emptyStateSubtitle?: string;
  suggestions?: string[];
  showHeader?: boolean;
  showClearButton?: boolean;
  chatInputProps?: Partial<ChatInputProps>;
}

export function ChatContainer({
  onSendMessage,
  title = 'Nexus AI Assistant',
  subtitle = 'AI-powered tutor — private & secure',
  headerIcon = <Sparkles className='w-5 h-5' />,
  emptyStateIcon = '✨',
  emptyStateTitle = 'Welcome to Nexus AI',
  emptyStateSubtitle = 'Ask questions about your courses, get explanations, examples, or study plans.',
  suggestions = ['Summarize', 'Study Plan', 'Examples'],
  showHeader = true,
  showClearButton = true,
  chatInputProps = {},
}: ChatContainerProps) {
  const [messages, setMessages] = useState<ChatMessageProps[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (content: string) => {
    setMessages((prev) => [...prev, { role: 'user', content }]);
    setIsLoading(true);

    try {
      const response = await onSendMessage(content);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: response },
      ]);
    } catch (error) {
      console.error('Failed to get AI response:', error);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            'Sorry, I encountered an error processing your request. Please try again.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div className='flex flex-col bg-gradient-to-b from-background/50 via-background to-background h-full'>
      {/* Header */}
      {showHeader && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className='flex justify-between items-center gap-4 backdrop-blur-sm px-5 py-4 border-white/5 border-b'
        >
          <div className='flex items-center gap-3'>
            <div className='flex justify-center items-center bg-gradient-to-br from-orange-500 to-orange-600 shadow-lg rounded-lg w-10 h-10 text-white'>
              {headerIcon}
            </div>
            <div>
              <h2 className='font-semibold text-foreground text-base'>
                {title}
              </h2>
              <p className='text-foreground/60 text-xs'>{subtitle}</p>
            </div>
          </div>

          {showClearButton && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={clearChat}
              disabled={messages.length === 0}
              className='bg-white/8 hover:bg-white/12 disabled:opacity-30 p-2 rounded-lg text-foreground/70 transition-all duration-200 disabled:cursor-not-allowed'
              title='Clear conversation'
            >
              <RotateCcw className='w-4 h-4' />
            </motion.button>
          )}
        </motion.div>
      )}

      {/* Messages area */}
      <div className='flex-1 min-h-0 overflow-x-hidden overflow-y-auto scroll-smooth'>
        <div className='space-y-2 px-4 py-4'>
          {messages.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className='flex flex-col justify-center items-center gap-4 py-12 h-full'
            >
              <motion.div
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ repeat: Infinity, duration: 3 }}
                className='flex justify-center items-center bg-gradient-to-br from-orange-500/20 to-orange-600/20 rounded-full w-20 h-20 text-4xl'
              >
                {emptyStateIcon}
              </motion.div>
              <div className='space-y-2 max-w-sm text-center'>
                <h3 className='font-semibold text-foreground text-lg'>
                  {emptyStateTitle}
                </h3>
                <p className='text-foreground/60 text-sm'>
                  {emptyStateSubtitle}
                </p>
              </div>
            </motion.div>
          ) : (
            messages.map((message, index) => (
              <ChatMessage key={index} {...message} />
            ))
          )}

          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className='flex gap-1 py-4'
            >
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  animate={{ y: [0, -8, 0] }}
                  transition={{
                    repeat: Infinity,
                    duration: 0.8,
                    delay: i * 0.1,
                  }}
                  className='bg-orange-500 rounded-full w-2 h-2'
                />
              ))}
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input area */}
      <ChatInput
        onSend={handleSendMessage}
        isLoading={isLoading}
        suggestions={suggestions}
        {...chatInputProps}
      />
    </div>
  );
}
