'use client';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, Sparkles } from 'lucide-react';
import { KeyboardEvent, useState } from 'react';
import { motion } from 'framer-motion';

export interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading?: boolean;
  placeholder?: string;
  suggestions?: string[];
  maxHeight?: number;
}

export function ChatInput({
  onSend,
  isLoading = false,
  placeholder = 'Message Nexus AI...',
  suggestions = ['Summarize', 'Study Plan', 'Examples'],
  maxHeight = 160,
}: ChatInputProps) {
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (input.trim() && !isLoading) {
      onSend(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestion = (suggestion: string) => {
    setInput(suggestion);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className='flex flex-col gap-3 bg-gradient-to-t from-white/3 to-transparent p-4 border-white/5 border-t'
    >
      {/* Suggestion pills */}
      {suggestions.length > 0 && !input.trim() && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          className='flex flex-wrap gap-2'
        >
          {suggestions.map((suggestion, index) => (
            <motion.button
              key={index}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleSuggestion(suggestion)}
              className='flex items-center gap-1.5 bg-white/8 hover:bg-white/12 px-3 py-1.5 border border-white/10 rounded-full font-medium text-foreground/70 hover:text-foreground text-xs transition-all duration-200'
            >
              <Sparkles className='w-3.5 h-3.5' />
              {suggestion}
            </motion.button>
          ))}
        </motion.div>
      )}

      {/* Input field */}
      <div className='flex items-end gap-2'>
        <div className='group relative flex-1'>
          <div className='absolute inset-0 bg-gradient-to-r from-blue-500/20 via-transparent to-blue-600/20 opacity-0 group-focus-within:opacity-100 blur-sm rounded-2xl transition-opacity duration-300' />
          <Textarea
            placeholder={placeholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            className='relative bg-white/8 backdrop-blur-sm p-3 border border-white/10 focus:border-blue-500/50 rounded-2xl focus:outline-none focus:ring-0 min-h-[44px] max-h-40 placeholder:text-foreground/40 text-sm transition-all duration-200 resize-none'
            style={{ maxHeight: `${maxHeight}px` }}
          />
        </div>

        <motion.div
          whileHover={
            !isLoading && input.trim() ? { scale: 1.05 } : { scale: 1 }
          }
          whileTap={!isLoading && input.trim() ? { scale: 0.95 } : { scale: 1 }}
        >
          <Button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            size='icon'
            className='relative bg-blue-600 hover:bg-blue-700 disabled:opacity-50 shadow-lg rounded-xl w-10 h-10 overflow-hidden transition-all duration-200 disabled:cursor-not-allowed'
          >
            <motion.div
              animate={isLoading ? { scale: [1, 1.1, 1] } : {}}
              transition={isLoading ? { repeat: Infinity, duration: 1.5 } : {}}
            >
              <Send className='w-4 h-4 text-white' />
            </motion.div>
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}
