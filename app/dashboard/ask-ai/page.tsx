'use client';

import { ChatContainer } from '@/components/chat/chat-container';
import { CallAiAction } from './_actions';
import { motion } from 'framer-motion';

export default function AskAIPage() {
  const handleSendMessage = async (content: string): Promise<string> => {
    try {
      const response = await CallAiAction({
        prompt: content,
        includeCourseInfo: true,
      });
      return response;
    } catch (error) {
      console.error('Error calling AI:', error);
      throw error;
    }
  };

  return (
    <div className='relative flex flex-col bg-gradient-to-br from-background via-background/95 to-primary/5 h-[calc(100vh-4rem)] overflow-hidden'>
      {/* Animated background elements */}
      <div className='absolute inset-0 overflow-hidden pointer-events-none'>
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: 'linear',
          }}
          className='-top-1/2 -right-1/2 absolute bg-primary/5 blur-3xl rounded-full w-full h-full'
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [0, -90, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: 'linear',
          }}
          className='-bottom-1/2 -left-1/2 absolute bg-secondary/5 blur-3xl rounded-full w-full h-full'
        />
      </div>

      {/* Main content */}
      <div className='relative flex flex-col flex-1 mx-auto px-4 py-4 w-full max-w-4xl'>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className='mb-4 text-center pointer-events-none'
        >
          <h1 className='bg-clip-text bg-gradient-to-r from-primary to-secondary font-bold text-transparent text-3xl'>
            Ask AI
          </h1>
          <p className='mt-1 text-muted-foreground text-sm'>
            Your personal learning companion
          </p>
        </motion.div>

        {/* Chat Container */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className='flex-1 min-h-0 overflow-hidden'
        >
          <div className='bg-gradient-to-b from-white/3 to-transparent backdrop-blur-sm p-1 rounded-3xl w-full h-full'>
            <ChatContainer
              onSendMessage={handleSendMessage}
              title='Nexus AI'
              subtitle='Smart tutoring assistant'
              suggestions={[
                'Summarize courses',
                'Create study plan',
                'Explain concept',
              ]}
              showHeader={true}
              showClearButton={true}
              chatInputProps={{
                placeholder: 'Ask about your courses...',
                maxHeight: 140,
              }}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
