'use client';

import { cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/avatar';
import { Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';

export interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
  avatar?: React.ReactNode;
}

export function ChatMessage({ role, content, avatar }: ChatMessageProps) {
  const isUser = role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        'flex gap-3 px-0 py-2 w-full',
        isUser ? 'flex-row-reverse' : 'flex-row'
      )}
    >
      {/* Avatar */}
      <div className='flex-shrink-0 pt-0.5'>
        {avatar ? (
          avatar
        ) : (
          <Avatar
            className={cn(
              'flex justify-center items-center shadow-sm ring-1 w-8 h-8',
              isUser
                ? 'bg-gradient-to-br from-blue-500 to-blue-600 ring-blue-400/30'
                : 'bg-gradient-to-br from-orange-500 to-orange-600 ring-orange-400/30'
            )}
          >
            {isUser ? (
              <span className='font-semibold text-white text-xs'>You</span>
            ) : (
              <Sparkles className='w-4 h-4 text-white' />
            )}
          </Avatar>
        )}
      </div>

      {/* Message bubble */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.05 }}
        className={cn(
          'flex-1 max-w-2xl',
          isUser ? 'flex justify-end' : 'flex justify-start'
        )}
      >
        <div
          className={cn(
            'backdrop-blur-sm px-4 py-3 rounded-2xl transition-all duration-200',
            isUser
              ? 'bg-blue-600 text-white rounded-br-md shadow-md hover:shadow-lg hover:bg-blue-700'
              : 'bg-white/8 dark:bg-white/6 text-foreground border border-white/10 hover:bg-white/12'
          )}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className='dark:prose-invert max-w-none text-sm break-words leading-relaxed prose prose-sm'
          >
            {isUser ? (
              <p className='m-0 whitespace-pre-wrap'>{content}</p>
            ) : (
              <div className='prose-code:bg-white/10 prose-p:m-0 prose-li:my-0 prose-ol:my-1 prose-ul:my-1 prose-p:mb-2 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-strong:font-semibold prose-code:text-sm'>
                <ReactMarkdown
                  components={{
                    p: ({ node, ...props }) => (
                      <p className='m-0 mb-2' {...props} />
                    ),
                    ul: ({ node, ...props }) => (
                      <ul className='my-1 pl-4' {...props} />
                    ),
                    ol: ({ node, ...props }) => (
                      <ol className='my-1 pl-4' {...props} />
                    ),
                    li: ({ node, ...props }) => (
                      <li className='my-0' {...props} />
                    ),
                  }}
                >
                  {content}
                </ReactMarkdown>
              </div>
            )}
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}
