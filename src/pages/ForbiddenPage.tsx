import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlertIcon, HomeIcon, LogInIcon } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { AppView } from '../lib/types';
interface ForbiddenPageProps {
  navigate: (view: AppView) => void;
}
export function ForbiddenPage({ navigate }: ForbiddenPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0B0114] to-[#1A0232] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Giant background 403 */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
        <span className="text-[180px] sm:text-[250px] font-bold text-white/[0.03] leading-none">
          403
        </span>
      </div>

      <motion.div
        initial={{
          opacity: 0,
          scale: 0.9
        }}
        animate={{
          opacity: 1,
          scale: 1
        }}
        transition={{
          duration: 0.5,
          type: 'spring'
        }}
        className="text-center max-w-md relative z-10">

        {/* Animated shield with red pulse */}
        <motion.div
          initial={{
            scale: 0
          }}
          animate={{
            scale: 1
          }}
          transition={{
            delay: 0.2,
            type: 'spring',
            stiffness: 200
          }}
          className="relative mx-auto mb-8 w-28 h-28">

          <motion.div
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.3, 0, 0.3]
            }}
            transition={{
              repeat: Infinity,
              duration: 2,
              ease: 'easeInOut'
            }}
            className="absolute inset-0 bg-[#FF4D6A]/20 rounded-full" />

          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 bg-[#FF4D6A]/10 rounded-full flex items-center justify-center border border-[#FF4D6A]/20">
              <ShieldAlertIcon className="w-12 h-12 text-[#FF4D6A]" />
            </div>
          </div>
        </motion.div>

        <motion.h1
          initial={{
            opacity: 0,
            y: 10
          }}
          animate={{
            opacity: 1,
            y: 0
          }}
          transition={{
            delay: 0.3
          }}
          className="text-5xl font-bold text-white mb-3 font-heading">

          Access Denied
        </motion.h1>

        <motion.p
          initial={{
            opacity: 0,
            y: 10
          }}
          animate={{
            opacity: 1,
            y: 0
          }}
          transition={{
            delay: 0.4
          }}
          className="text-[#94A3B8] mb-10 text-lg leading-relaxed">

          You don't have the necessary permissions to access this area. Please
          sign in with the correct account.
        </motion.p>

        <motion.div
          initial={{
            opacity: 0,
            y: 10
          }}
          animate={{
            opacity: 1,
            y: 0
          }}
          transition={{
            delay: 0.5
          }}
          className="flex flex-col sm:flex-row gap-4 justify-center">

          <Button
            variant="outline"
            size="lg"
            icon={<LogInIcon className="w-4 h-4" />}
            onClick={() => navigate('user-login')}>

            Sign In
          </Button>
          <Button
            variant="primary"
            size="lg"
            icon={<HomeIcon className="w-4 h-4" />}
            onClick={() => navigate('landing')}>

            Return Home
          </Button>
        </motion.div>
      </motion.div>
    </div>);

}