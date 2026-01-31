"use client";

import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Portal } from "@mui/material";

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  rotation: number;
  velocityX: number;
  velocityY: number;
  type: "confetti" | "sparkle" | "star" | "circle" | "ring" | "emoji";
  delay: number;
  emoji?: string;
}

interface CelebrationExplosionProps {
  isActive: boolean;
  onComplete?: () => void;
  // Achievement-specific customization props
  colors?: string[];
  emojis?: string[];
  particleCount?: number;
  text?: string;
  subtext?: string;
  duration?: number;
}

// Default festival color palette - vibrant and celebratory
const DEFAULT_COLORS = [
  "#FF6B6B", // Coral Red
  "#4ECDC4", // Teal
  "#FFE66D", // Sunny Yellow
  "#95E1D3", // Mint
  "#F38181", // Salmon Pink
  "#AA96DA", // Lavender
  "#FCBAD3", // Pink
  "#A8E6CF", // Seafoam
  "#FF9F43", // Orange
  "#6C5CE7", // Purple
  "#00D2D3", // Cyan
  "#FF6B81", // Rose
  "#2DD4BF", // Primary Teal (app color)
  "#F59E0B", // Amber (app highlight)
  "#10B981", // Emerald
];

const DEFAULT_EMOJIS = ["🎉", "🎊", "✨", "🌟", "💫", "🎯", "🏆", "🚀", "💪", "⭐"];
const DEFAULT_PARTICLE_COUNT = 320;
const DEFAULT_DURATION = 4500;
const DEFAULT_TEXT = "🎉 Congratulations! 🎉";
const DEFAULT_SUBTEXT = "";

// Generate random particles for explosion
const generateParticles = (count: number, wave: number, colors: string[], emojis: string[]): Particle[] => {
  const particles: Particle[] = [];
  const centerX = typeof window !== "undefined" ? window.innerWidth / 2 : 500;
  const centerY = typeof window !== "undefined" ? window.innerHeight / 2 : 400;

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const velocity = 300 + Math.random() * 600 + wave * 100;
    const types: Particle["type"][] = ["confetti", "sparkle", "star", "circle", "ring"];
    const type = Math.random() > 0.85 ? "emoji" : types[Math.floor(Math.random() * types.length)];

    particles.push({
      id: wave * 1000 + i,
      x: centerX,
      y: centerY,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: type === "emoji" ? 24 + Math.random() * 16 : 6 + Math.random() * 12,
      rotation: Math.random() * 360,
      velocityX: Math.cos(angle) * velocity * (0.5 + Math.random()),
      velocityY: Math.sin(angle) * velocity * (0.5 + Math.random()) - 200, // Upward bias
      type,
      delay: wave * 0.15 + Math.random() * 0.1,
      emoji: type === "emoji" ? emojis[Math.floor(Math.random() * emojis.length)] : undefined,
    });
  }

  return particles;
};

// Sparkle burst from corners
const generateCornerSparkles = (totalCount: number, colors: string[]): Particle[] => {
  const sparkles: Particle[] = [];
  const corners = [
    { x: 0, y: 0 },
    { x: typeof window !== "undefined" ? window.innerWidth : 1000, y: 0 },
    { x: 0, y: typeof window !== "undefined" ? window.innerHeight : 800 },
    { x: typeof window !== "undefined" ? window.innerWidth : 1000, y: typeof window !== "undefined" ? window.innerHeight : 800 },
  ];

  const perCorner = Math.floor(totalCount / 4);

  corners.forEach((corner, cornerIndex) => {
    for (let i = 0; i < perCorner; i++) {
      const angle = (Math.PI / 2) * cornerIndex + Math.random() * (Math.PI / 2);
      const velocity = 200 + Math.random() * 300;

      sparkles.push({
        id: 5000 + cornerIndex * 100 + i,
        x: corner.x,
        y: corner.y,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 4 + Math.random() * 8,
        rotation: Math.random() * 360,
        velocityX: Math.cos(angle) * velocity * (corner.x === 0 ? 1 : -1),
        velocityY: Math.sin(angle) * velocity * (corner.y === 0 ? 1 : -1),
        type: "sparkle",
        delay: 0.3 + cornerIndex * 0.1,
      });
    }
  });

  return sparkles;
};

// Floating rise particles (like bubbles/lanterns)
const generateRisingParticles = (count: number, colors: string[]): Particle[] => {
  const particles: Particle[] = [];
  const width = typeof window !== "undefined" ? window.innerWidth : 1000;
  const height = typeof window !== "undefined" ? window.innerHeight : 800;

  for (let i = 0; i < count; i++) {
    particles.push({
      id: 6000 + i,
      x: Math.random() * width,
      y: height + 50,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 8 + Math.random() * 12,
      rotation: Math.random() * 360,
      velocityX: (Math.random() - 0.5) * 100,
      velocityY: -150 - Math.random() * 200,
      type: Math.random() > 0.7 ? "star" : "circle",
      delay: 0.5 + Math.random() * 1,
    });
  }

  return particles;
};

// Render different particle shapes
const ParticleShape = ({ particle }: { particle: Particle }) => {
  switch (particle.type) {
    case "emoji":
      return (
        <span style={{ fontSize: particle.size, filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))" }}>
          {particle.emoji}
        </span>
      );

    case "star":
      return (
        <svg width={particle.size} height={particle.size} viewBox="0 0 24 24" fill={particle.color}>
          <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
        </svg>
      );

    case "sparkle":
      return (
        <svg width={particle.size} height={particle.size} viewBox="0 0 24 24" fill={particle.color}>
          <path d="M12 0L14 10L24 12L14 14L12 24L10 14L0 12L10 10L12 0Z" />
        </svg>
      );

    case "ring":
      return (
        <div
          style={{
            width: particle.size,
            height: particle.size,
            borderRadius: "50%",
            border: `3px solid ${particle.color}`,
            boxShadow: `0 0 ${particle.size / 2}px ${particle.color}`,
          }}
        />
      );

    case "circle":
      return (
        <div
          style={{
            width: particle.size,
            height: particle.size,
            borderRadius: "50%",
            backgroundColor: particle.color,
            boxShadow: `0 0 ${particle.size}px ${particle.color}50`,
          }}
        />
      );

    case "confetti":
    default:
      return (
        <div
          style={{
            width: particle.size,
            height: particle.size * 0.6,
            backgroundColor: particle.color,
            borderRadius: 2,
            boxShadow: `0 2px 8px ${particle.color}60`,
          }}
        />
      );
  }
};

export default function CelebrationExplosion({
  isActive,
  onComplete,
  colors = DEFAULT_COLORS,
  emojis = DEFAULT_EMOJIS,
  particleCount = DEFAULT_PARTICLE_COUNT,
  text = DEFAULT_TEXT,
  subtext = DEFAULT_SUBTEXT,
  duration = DEFAULT_DURATION,
}: CelebrationExplosionProps) {
  const [showCelebration, setShowCelebration] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [screenShake, setScreenShake] = useState(false);

  // Calculate wave distribution based on total particle count
  // Performance: Distribute particles across waves for staggered effect
  const waveDistribution = useMemo(() => {
    const baseWave1 = Math.floor(particleCount * 0.25); // 25%
    const baseWave2 = Math.floor(particleCount * 0.19); // 19%
    const baseWave3 = Math.floor(particleCount * 0.16); // 16%
    const baseWave4 = Math.floor(particleCount * 0.12); // 12%
    const corners = Math.floor(particleCount * 0.19); // 19%
    const rising = particleCount - (baseWave1 + baseWave2 + baseWave3 + baseWave4 + corners); // Remaining ~9%

    return { baseWave1, baseWave2, baseWave3, baseWave4, corners, rising };
  }, [particleCount]);

  // Generate all particles when activated
  const allParticles = useMemo(() => {
    if (!isActive) return [];

    // Multiple waves of explosions for maximum impact
    const wave1 = generateParticles(waveDistribution.baseWave1, 0, colors, emojis);
    const wave2 = generateParticles(waveDistribution.baseWave2, 1, colors, emojis);
    const wave3 = generateParticles(waveDistribution.baseWave3, 2, colors, emojis);
    const wave4 = generateParticles(waveDistribution.baseWave4, 3, colors, emojis);
    const cornerSparkles = generateCornerSparkles(waveDistribution.corners, colors);
    const risingParticles = generateRisingParticles(waveDistribution.rising, colors);

    return [...wave1, ...wave2, ...wave3, ...wave4, ...cornerSparkles, ...risingParticles];
  }, [isActive, waveDistribution, colors, emojis]);

  useEffect(() => {
    if (isActive) {
      setShowCelebration(true);
      setParticles(allParticles);

      // Trigger screen shake for impact
      setScreenShake(true);
      const shakeTimer = setTimeout(() => setScreenShake(false), 500);

      // Auto-hide after animation completes (use custom duration)
      const timer = setTimeout(() => {
        setShowCelebration(false);
        onComplete?.();
      }, duration);

      return () => {
        clearTimeout(timer);
        clearTimeout(shakeTimer);
      };
    } else {
      setShowCelebration(false);
      setParticles([]);
    }
  }, [isActive, allParticles, onComplete]);

  if (!showCelebration) return null;

  return (
    <Portal>
      {/* Screen shake effect */}
      <style>
        {`
          @keyframes celebrationShake {
            0%, 100% { transform: translate(0, 0) rotate(0deg); }
            10% { transform: translate(-3px, -2px) rotate(-0.5deg); }
            20% { transform: translate(3px, 2px) rotate(0.5deg); }
            30% { transform: translate(-2px, 3px) rotate(-0.3deg); }
            40% { transform: translate(2px, -2px) rotate(0.3deg); }
            50% { transform: translate(-1px, 2px) rotate(-0.2deg); }
            60% { transform: translate(1px, -1px) rotate(0.2deg); }
            70% { transform: translate(-1px, 1px) rotate(-0.1deg); }
            80% { transform: translate(1px, -1px) rotate(0.1deg); }
            90% { transform: translate(0, 1px) rotate(0deg); }
          }

          @keyframes goldenPulse {
            0%, 100% { opacity: 0; }
            50% { opacity: 0.4; }
          }

          @keyframes rainbowBorder {
            0% { filter: hue-rotate(0deg); }
            100% { filter: hue-rotate(360deg); }
          }
        `}
      </style>

      {/* Main celebration container with optional shake */}
      <motion.div
        animate={screenShake ? {
          x: [0, -5, 5, -3, 3, -1, 1, 0],
          y: [0, -3, 3, -2, 2, -1, 1, 0],
        } : {}}
        transition={{ duration: 0.5, ease: "easeOut" }}
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 999999,
          overflow: "hidden",
        }}
      >
        {/* Central flash burst */}
        <AnimatePresence>
          <motion.div
            key="central-flash"
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              opacity: [0, 1, 0.8, 0],
              scale: [0, 1.5, 2, 3],
            }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 200,
              height: 200,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(45, 212, 191, 0.6) 0%, rgba(245, 158, 11, 0.4) 40%, transparent 70%)",
              filter: "blur(20px)",
            }}
          />
        </AnimatePresence>

        {/* Secondary radial burst rings */}
        {[0, 1, 2].map((ring) => (
          <motion.div
            key={`ring-${ring}`}
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              opacity: [0, 0.6, 0],
              scale: [0, 2 + ring, 4 + ring * 1.5],
            }}
            transition={{
              duration: 1.2,
              delay: ring * 0.15,
              ease: "easeOut",
            }}
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 100,
              height: 100,
              borderRadius: "50%",
              border: `3px solid ${colors[ring * 3]}`,
              boxShadow: `0 0 30px ${colors[ring * 3]}80`,
            }}
          />
        ))}

        {/* Particle explosions */}
        <AnimatePresence>
          {particles.map((particle) => (
            <motion.div
              key={particle.id}
              initial={{
                x: particle.x,
                y: particle.y,
                scale: 0,
                opacity: 0,
                rotate: 0,
              }}
              animate={{
                x: particle.x + particle.velocityX,
                y: particle.y + particle.velocityY + 400, // Gravity effect
                scale: [0, 1.2, 1, 0.8, 0],
                opacity: [0, 1, 1, 0.8, 0],
                rotate: particle.rotation + Math.random() * 720 - 360,
              }}
              transition={{
                duration: 2.5 + Math.random() * 1,
                delay: particle.delay,
                ease: [0.25, 0.46, 0.45, 0.94],
                x: { duration: 2.5, ease: "easeOut" },
                y: { duration: 2.5, ease: [0.25, 0.1, 0.25, 1] }, // Custom curve for gravity
              }}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ParticleShape particle={particle} />
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Glowing streaks / shooting stars */}
        {[...Array(8)].map((_, i) => {
          const angle = (Math.PI * 2 * i) / 8;
          const startX = typeof window !== "undefined" ? window.innerWidth / 2 : 500;
          const startY = typeof window !== "undefined" ? window.innerHeight / 2 : 400;
          const endX = startX + Math.cos(angle) * 600;
          const endY = startY + Math.sin(angle) * 600;

          return (
            <motion.div
              key={`streak-${i}`}
              initial={{
                x: startX,
                y: startY,
                opacity: 0,
                scale: 0.5,
              }}
              animate={{
                x: endX,
                y: endY,
                opacity: [0, 1, 1, 0],
                scale: [0.5, 1, 0.8, 0],
              }}
              transition={{
                duration: 0.8,
                delay: 0.1 + i * 0.05,
                ease: "easeOut",
              }}
              style={{
                position: "absolute",
                width: 80,
                height: 4,
                background: `linear-gradient(90deg, transparent, ${colors[i % colors.length]}, ${colors[(i + 1) % colors.length]})`,
                borderRadius: 2,
                transform: `rotate(${(angle * 180) / Math.PI}deg)`,
                boxShadow: `0 0 20px ${colors[i % colors.length]}`,
                transformOrigin: "left center",
              }}
            />
          );
        })}

        {/* Floating celebration text */}
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.5 }}
          animate={{
            opacity: [0, 1, 1, 0],
            y: [50, -20, -40, -100],
            scale: [0.5, 1.2, 1, 0.8],
          }}
          transition={{
            duration: 2,
            delay: 0.3,
            ease: "easeOut",
          }}
          style={{
            position: "absolute",
            top: "35%",
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: "3rem",
            fontWeight: 800,
            background: `linear-gradient(135deg, ${colors[0]} 0%, ${colors[Math.floor(colors.length / 2)]} 50%, ${colors[colors.length - 1]} 100%)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            textShadow: `0 4px 30px ${colors[0]}80`,
            whiteSpace: "nowrap",
            filter: `drop-shadow(0 0 30px ${colors[Math.floor(colors.length / 2)]}80)`,
            textAlign: "center",
          }}
        >
          {text}
        </motion.div>

        {/* Subtext (if provided) */}
        {subtext && (
          <motion.div
            initial={{ opacity: 0, y: 70, scale: 0.5 }}
            animate={{
              opacity: [0, 1, 1, 0],
              y: [70, 10, 0, -60],
              scale: [0.5, 1.1, 1, 0.8],
            }}
            transition={{
              duration: 2,
              delay: 0.5,
              ease: "easeOut",
            }}
            style={{
              position: "absolute",
              top: "45%",
              left: "50%",
              transform: "translateX(-50%)",
              fontSize: "1.5rem",
              fontWeight: 600,
              background: `linear-gradient(135deg, ${colors[1]} 0%, ${colors[colors.length - 2]} 100%)`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              whiteSpace: "nowrap",
              textAlign: "center",
            }}
          >
            {subtext}
          </motion.div>
        )}

        {/* Shimmer overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{
            opacity: [0, 0.3, 0],
          }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(ellipse at center, rgba(255, 255, 255, 0.2) 0%, transparent 60%)",
            pointerEvents: "none",
          }}
        />

        {/* Sparkle rain effect */}
        {[...Array(25)].map((_, i) => (
          <motion.div
            key={`rain-${i}`}
            initial={{
              x: Math.random() * (typeof window !== "undefined" ? window.innerWidth : 1000),
              y: -20,
              opacity: 0,
            }}
            animate={{
              y: (typeof window !== "undefined" ? window.innerHeight : 800) + 50,
              opacity: [0, 1, 1, 0],
              rotate: 720,
            }}
            transition={{
              duration: 2.5 + Math.random(),
              delay: 0.3 + Math.random() * 1.5,
              ease: "linear",
            }}
            style={{
              position: "absolute",
              width: 10,
              height: 10,
            }}
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill={colors[i % colors.length]}>
              <path d="M12 0L14 10L24 12L14 14L12 24L10 14L0 12L10 10L12 0Z" />
            </svg>
          </motion.div>
        ))}

        {/* Golden vignette flash */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.6, 0] }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(circle at center, transparent 30%, rgba(245, 158, 11, 0.3) 70%, rgba(245, 158, 11, 0.5) 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Firework bursts at random positions */}
        {[
          { x: "20%", y: "30%", delay: 0.4, color: "#FF6B6B" },
          { x: "80%", y: "25%", delay: 0.6, color: "#4ECDC4" },
          { x: "15%", y: "70%", delay: 0.8, color: "#FFE66D" },
          { x: "85%", y: "65%", delay: 1.0, color: "#AA96DA" },
          { x: "50%", y: "20%", delay: 0.5, color: "#2DD4BF" },
          { x: "30%", y: "80%", delay: 1.2, color: "#F59E0B" },
          { x: "70%", y: "75%", delay: 1.1, color: "#FF6B81" },
        ].map((burst, i) => (
          <motion.div
            key={`firework-${i}`}
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              opacity: [0, 1, 0.8, 0],
              scale: [0, 1, 1.5, 2],
            }}
            transition={{
              duration: 0.8,
              delay: burst.delay,
              ease: "easeOut",
            }}
            style={{
              position: "absolute",
              left: burst.x,
              top: burst.y,
              width: 60,
              height: 60,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${burst.color} 0%, ${burst.color}80 30%, transparent 70%)`,
              boxShadow: `0 0 40px ${burst.color}, 0 0 80px ${burst.color}60`,
              transform: "translate(-50%, -50%)",
            }}
          />
        ))}

        {/* Rotating golden ring */}
        <motion.div
          initial={{ opacity: 0, scale: 0, rotate: 0 }}
          animate={{
            opacity: [0, 0.8, 0.6, 0],
            scale: [0, 1.5, 2, 2.5],
            rotate: 180,
          }}
          transition={{ duration: 1.5, delay: 0.2, ease: "easeOut" }}
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 150,
            height: 150,
            borderRadius: "50%",
            border: "4px solid transparent",
            borderTopColor: "#F59E0B",
            borderRightColor: "#2DD4BF",
            boxShadow: "0 0 30px rgba(245, 158, 11, 0.5), inset 0 0 30px rgba(45, 212, 191, 0.3)",
          }}
        />

        {/* Success checkmark burst */}
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{
            opacity: [0, 1, 1, 0],
            scale: [0, 1.3, 1, 0.8],
          }}
          transition={{ duration: 1.5, delay: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 80,
            height: 80,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #2DD4BF 0%, #10B981 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 60px rgba(45, 212, 191, 0.6), 0 0 100px rgba(16, 185, 129, 0.4)",
          }}
        >
          <svg width="40" height="40" viewBox="0 0 24 24" fill="white">
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
          </svg>
        </motion.div>

        {/* Starburst lines from center */}
        {[...Array(16)].map((_, i) => {
          const angle = (Math.PI * 2 * i) / 16;
          return (
            <motion.div
              key={`starburst-${i}`}
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{
                opacity: [0, 0.8, 0],
                scaleX: [0, 1, 1.2],
              }}
              transition={{
                duration: 0.6,
                delay: 0.05 + i * 0.02,
                ease: "easeOut",
              }}
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                width: 200,
                height: 2,
                background: `linear-gradient(90deg, ${colors[i % colors.length]}, transparent)`,
                transformOrigin: "left center",
                transform: `rotate(${(angle * 180) / Math.PI}deg)`,
              }}
            />
          );
        })}
      </motion.div>
    </Portal>
  );
}
