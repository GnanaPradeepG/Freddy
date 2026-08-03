import { motion } from 'framer-motion';

import { APP_NAME } from '@jarvis/shared';

import { useAppStore } from '@/shared/stores/app-store';

export function HomePage() {
  const ready = useAppStore((state) => state.ready);

  return (
    <main
      className="bg-background flex min-h-screen items-center justify-center"
      data-ready={ready}
    >
      <motion.h1
        className="text-foreground text-center text-5xl font-light tracking-tight md:text-7xl"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        {APP_NAME}
      </motion.h1>
    </main>
  );
}
