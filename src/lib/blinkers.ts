import type { Blinker } from './types';

interface BlinkerFrameSet {
  count: number;
  delay: string;
  delayMs: number;
}

const frameSets: Record<Blinker, BlinkerFrameSet> = {
  default: { count: 6, delay: '0.05', delayMs: 50 },
  '1': { count: 7, delay: '0.01', delayMs: 10 },
  '2': { count: 2, delay: '0.15', delayMs: 150 },
  '3': { count: 2, delay: '0.1', delayMs: 100 },
  '4': { count: 2, delay: '0.6', delayMs: 600 },
  '5': { count: 6, delay: '0.17', delayMs: 170 },
};

export function getBlinkerFrames(blinker: Blinker): { paths: string[]; delayMs: number } {
  const frameSet = frameSets[blinker];
  return {
    paths: Array.from(
      { length: frameSet.count },
      (_, index) => `res/blinkers/frames/${blinker}/frame_${index}_delay-${frameSet.delay}s.gif`,
    ),
    delayMs: frameSet.delayMs,
  };
}
