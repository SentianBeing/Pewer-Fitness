'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Image from 'next/image';

interface SplashScreenProps {
  onFinish?: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false);
      if (onFinish) {
        onFinish();
      }
    }, 2200);

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4, ease: 'easeInOut' } }}
          className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-between py-12 px-6 select-none"
        >
          {/* Top spacer */}
          <div className="w-full" />

          {/* Center Logo Area - Frameless, pure white background */}
          <div className="flex flex-col items-center justify-center text-center max-w-md w-full">
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-64 h-44 sm:w-80 sm:h-52 flex items-center justify-center"
            >
              <Image
                src="https://res.cloudinary.com/der2xk0cv/image/upload/v1786260949/ChatGPT_Image_Aug_9_2026_01_02_32_PM_e9j13g.png"
                alt="Logo"
                width={1536}
                height={1024}
                priority
                className="w-full h-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.25, duration: 0.4 }}
              className="mt-1 self-end pr-4 sm:pr-8"
            >
              <span className="text-xs sm:text-sm font-medium italic text-zinc-500 tracking-wide">
                &ldquo;A minimal progress tracker&rdquo;
              </span>
            </motion.div>
          </div>

          {/* Footer Developer Credit - Frameless minimal small text */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            className="text-[11px] font-bold tracking-wider text-zinc-500 flex items-center space-x-1"
          >
            <span>DEVELOPED BY KARTHIK</span>
            <span className="text-xs leading-none">❤️</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
