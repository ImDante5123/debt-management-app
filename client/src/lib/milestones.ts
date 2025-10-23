import confetti from 'canvas-confetti';

export interface Milestone {
  percentage: number;
  title: string;
  message: string;
}

export const MILESTONES: Milestone[] = [
  {
    percentage: 25,
    title: "First Quarter Done!",
    message: "You've paid off 25% of this debt. Keep up the momentum!"
  },
  {
    percentage: 50,
    title: "Halfway There!",
    message: "You're 50% done! You've got this!"
  },
  {
    percentage: 75,
    title: "Three Quarters Complete!",
    message: "Only 25% left to go. The finish line is in sight!"
  },
  {
    percentage: 100,
    title: "Debt-Free!",
    message: "Congratulations! You've paid off this debt completely!"
  }
];

export function getMilestoneForProgress(progress: number): Milestone | null {
  // Find the highest milestone reached
  const reached = MILESTONES.filter(m => progress >= m.percentage);
  return reached.length > 0 ? reached[reached.length - 1] : null;
}

export function checkMilestoneReached(
  debtId: string,
  previousProgress: number,
  currentProgress: number
): Milestone | null {
  // Find if we crossed a milestone threshold
  for (const milestone of MILESTONES) {
    if (previousProgress < milestone.percentage && currentProgress >= milestone.percentage) {
      return milestone;
    }
  }
  return null;
}

export function triggerConfetti() {
  const duration = 3000;
  const animationEnd = Date.now() + duration;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

  function randomInRange(min: number, max: number) {
    return Math.random() * (max - min) + min;
  }

  const interval: any = setInterval(function() {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = 50 * (timeLeft / duration);
    
    // Fire confetti from left
    confetti({
      ...defaults,
      particleCount,
      origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
    });
    
    // Fire confetti from right
    confetti({
      ...defaults,
      particleCount,
      origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
    });
  }, 250);
}
