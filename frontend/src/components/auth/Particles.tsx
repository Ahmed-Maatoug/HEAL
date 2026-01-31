"use client";

import { useMemo } from "react";

interface ParticleConfig {
  left: string;
  top: string;
  delay: string;
  size: "tiny" | "small" | "medium" | "large";
}

const generateParticles = (): ParticleConfig[] => {
  const particles: ParticleConfig[] = [];

  // Small particles (20)
  const smallPositions = [
    { left: "10%", top: "20%" },
    { left: "20%", top: "70%" },
    { left: "30%", top: "30%" },
    { left: "40%", top: "75%" },
    { left: "50%", top: "45%" },
    { left: "15%", top: "55%" },
    { left: "65%", top: "15%" },
    { left: "75%", top: "60%" },
    { left: "85%", top: "35%" },
    { left: "5%", top: "85%" },
    { left: "55%", top: "80%" },
    { left: "35%", top: "12%" },
    { left: "70%", top: "85%" },
    { left: "25%", top: "45%" },
    { left: "60%", top: "25%" },
    { left: "45%", top: "90%" },
    { left: "80%", top: "10%" },
    { left: "12%", top: "38%" },
    { left: "90%", top: "55%" },
    { left: "38%", top: "62%" },
  ];

  smallPositions.forEach((pos, i) => {
    particles.push({
      ...pos,
      delay: `${(i * 0.5) % 8}s`,
      size: "small",
    });
  });

  // Medium particles (10)
  const mediumPositions = [
    { left: "22%", top: "15%" },
    { left: "58%", top: "70%" },
    { left: "78%", top: "25%" },
    { left: "42%", top: "35%" },
    { left: "8%", top: "65%" },
    { left: "3%", top: "8%" },
    { left: "92%", top: "85%" },
    { left: "6%", top: "3%" },
    { left: "95%", top: "70%" },
    { left: "88%", top: "92%" },
  ];

  mediumPositions.forEach((pos, i) => {
    particles.push({
      ...pos,
      delay: `${(i * 0.5) % 8}s`,
      size: "medium",
    });
  });

  // Large particles (8)
  const largePositions = [
    { left: "18%", top: "8%" },
    { left: "68%", top: "45%" },
    { left: "48%", top: "18%" },
    { left: "82%", top: "78%" },
    { left: "32%", top: "88%" },
    { left: "4%", top: "12%" },
    { left: "94%", top: "65%" },
    { left: "2%", top: "45%" },
  ];

  largePositions.forEach((pos, i) => {
    particles.push({
      ...pos,
      delay: `${(i * 1) % 8}s`,
      size: "large",
    });
  });

  // Tiny particles (22)
  const tinyPositions = [
    { left: "1%", top: "5%" },
    { left: "7%", top: "2%" },
    { left: "3%", top: "18%" },
    { left: "9%", top: "10%" },
    { left: "5%", top: "28%" },
    { left: "2%", top: "35%" },
    { left: "8%", top: "48%" },
    { left: "91%", top: "58%" },
    { left: "96%", top: "72%" },
    { left: "88%", top: "80%" },
    { left: "93%", top: "88%" },
    { left: "97%", top: "95%" },
    { left: "85%", top: "68%" },
    { left: "90%", top: "48%" },
    { left: "94%", top: "38%" },
    { left: "98%", top: "25%" },
    { left: "87%", top: "15%" },
    { left: "92%", top: "8%" },
    { left: "1%", top: "75%" },
    { left: "6%", top: "88%" },
    { left: "3%", top: "95%" },
    { left: "11%", top: "82%" },
  ];

  tinyPositions.forEach((pos, i) => {
    particles.push({
      ...pos,
      delay: `${(i * 0.3) % 8}s`,
      size: "tiny",
    });
  });

  return particles;
};

export function Particles() {
  const particles = useMemo(() => generateParticles(), []);

  return (
    <>
      {particles.map((particle, index) => (
        <div
          key={index}
          className={`heal-particle ${particle.size}`}
          style={{
            left: particle.left,
            top: particle.top,
            animationDelay: particle.delay,
          }}
        />
      ))}
    </>
  );
}
