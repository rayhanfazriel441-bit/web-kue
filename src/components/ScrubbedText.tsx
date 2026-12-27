import { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';

interface ScrubbedWordProps {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
}

function ScrubbedWord({ word, progress, range }: ScrubbedWordProps) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <span className="relative inline-block mr-[0.26em]">
      <motion.span style={{ opacity }} className="will-change-[opacity]">
        {word}
      </motion.span>
    </span>
  );
}

interface ScrubbedTextProps {
  text: string;
  className?: string;
  as?: 'p' | 'h2' | 'blockquote';
}

export function ScrubbedText({
  text,
  className = '',
  as = 'p',
}: ScrubbedTextProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.88', 'end 0.42'],
  });

  const words = text.split(' ');
  const Tag = as;

  return (
    <div ref={containerRef}>
      <Tag className={className}>
        {words.map((word, idx) => {
          const start = idx / words.length;
          const end = Math.min(1, start + 1 / words.length + 0.08);
          return (
            <ScrubbedWord
              key={`${word}-${idx}`}
              word={word}
              progress={scrollYProgress}
              range={[start, end]}
            />
          );
        })}
      </Tag>
    </div>
  );
}
