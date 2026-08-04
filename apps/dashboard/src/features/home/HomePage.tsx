import { motion } from 'framer-motion';

import { useAppStore } from '@/shared/stores/app-store';

export function HomePage() {
  useAppStore((state) => state.ready);

  return (
    <main className="bg-background flex min-h-screen items-center justify-center">
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        <h1 className="text-foreground text-5xl font-light tracking-tight md:text-7xl">
          Jarvis OS
        </h1>
        <p className="text-muted-foreground mt-4 text-xl font-light tracking-wide md:text-2xl">
          Mission Control
        </p>
      </motion.div>
    </main>
  );
}
