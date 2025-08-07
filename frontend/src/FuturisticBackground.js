import React, { useState, useEffect, useRef } from 'react';
import './FuturisticBackground.css';

const FuturisticBackground = ({ 
  moodState = 'neutral', 
  intensity = 0.7, 
  theme = 'light',
  focusMode = false,
  children 
}) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const particlesRef = useRef([]);
  const [currentMood, setCurrentMood] = useState(moodState);

  // Particle system for different mood states
  const createParticles = (mood, count = 50) => {
    const particles = [];
    const colors = getMoodColors(mood);
    
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: Math.random() * 3 + 1,
        speedX: (Math.random() - 0.5) * 0.5,
        speedY: (Math.random() - 0.5) * 0.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        opacity: Math.random() * 0.6 + 0.2,
        pulse: Math.random() * Math.PI * 2,
        mood: mood
      });
    }
    return particles;
  };

  const getMoodColors = (mood) => {
    const colorMap = {
      energetic: ['#ff6b6b', '#ff8e53', '#ff6b35', '#ffaa44'],
      focused: ['#4ecdc4', '#45b7d1', '#96ceb4', '#74b9ff'],
      creative: ['#fd79a8', '#fdcb6e', '#e17055', '#fd79a8'],
      social: ['#00b894', '#00cec9', '#6c5ce7', '#a29bfe'],
      learning: ['#0984e3', '#74b9ff', '#00b894', '#00cec9'],
      maintenance: ['#636e72', '#b2bec3', '#74b9ff', '#a29bfe'],
      neutral: ['#74b9ff', '#a29bfe', '#fd79a8', '#fdcb6e']
    };
    return colorMap[mood] || colorMap.neutral;
  };

  const animateParticles = (canvas, ctx) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particlesRef.current.forEach((particle, index) => {
      // Update position
      particle.x += particle.speedX;
      particle.y += particle.speedY;
      particle.pulse += 0.02;
      
      // Wrap around screen
      if (particle.x > canvas.width) particle.x = 0;
      if (particle.x < 0) particle.x = canvas.width;
      if (particle.y > canvas.height) particle.y = 0;
      if (particle.y < 0) particle.y = canvas.height;
      
      // Mood-specific behaviors
      switch (particle.mood) {
        case 'energetic':
          particle.size = 2 + Math.sin(particle.pulse * 2) * 1;
          break;
        case 'focused':
          // Focus particles move in subtle waves
          particle.y += Math.sin(particle.x * 0.01 + particle.pulse) * 0.1;
          break;
        case 'creative':
          // Creative particles spiral
          const spiral = particle.pulse * 0.5;
          particle.speedX = Math.cos(spiral) * 0.2;
          particle.speedY = Math.sin(spiral) * 0.2;
          break;
        case 'learning':
          // Learning particles pulse like neurons
          particle.opacity = 0.3 + Math.sin(particle.pulse * 3) * 0.3;
          break;
      }
      
      // Draw particle
      ctx.globalAlpha = particle.opacity;
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
      
      // Add glow effect
      ctx.shadowColor = particle.color;
      ctx.shadowBlur = particle.size * 3;
      ctx.fill();
      ctx.shadowBlur = 0;
    });
    
    animationRef.current = requestAnimationFrame(() => animateParticles(canvas, ctx));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    // Create particles for current mood
    particlesRef.current = createParticles(currentMood, focusMode ? 30 : 50);
    
    // Start animation
    animateParticles(canvas, ctx);
    
    // Handle resize
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    window.addEventListener('resize', handleResize);
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      window.removeEventListener('resize', handleResize);
    };
  }, [currentMood, focusMode]);

  useEffect(() => {
    setCurrentMood(moodState);
  }, [moodState]);

  // Generate mood-specific visual elements
  const getMoodElements = () => {
    const elements = [];
    const moodConfig = {
      energetic: { shapes: ['lightning', 'star'], count: 6 },
      focused: { shapes: ['ring', 'dot'], count: 4 },
      creative: { shapes: ['swirl', 'brush'], count: 8 },
      social: { shapes: ['heart', 'wave'], count: 5 },
      learning: { shapes: ['bulb', 'neuron'], count: 7 },
      maintenance: { shapes: ['gear', 'grid'], count: 4 }
    };

    const config = moodConfig[currentMood] || moodConfig.focused;
    
    for (let i = 0; i < config.count; i++) {
      const shape = config.shapes[Math.floor(Math.random() * config.shapes.length)];
      elements.push(
        <div
          key={`${currentMood}-${i}`}
          className={`mood-element mood-${shape} mood-${currentMood}`}
          style={{
            left: `${Math.random() * 90 + 5}%`,
            top: `${Math.random() * 90 + 5}%`,
            animationDelay: `${Math.random() * 10}s`,
            opacity: intensity
          }}
        />
      );
    }
    
    return elements;
  };

  return (
    <div className={`futuristic-background ${theme} mood-${currentMood} ${focusMode ? 'focus-active' : ''}`}>
      {/* Animated Gradient Layers */}
      <div className="gradient-layer gradient-primary" />
      <div className="gradient-layer gradient-secondary" />
      <div className="gradient-layer gradient-tertiary" />
      
      {/* Particle Canvas */}
      <canvas
        ref={canvasRef}
        className="particle-canvas"
        style={{ opacity: intensity }}
      />
      
      {/* Mood-specific Visual Elements */}
      <div className="mood-elements">
        {getMoodElements()}
      </div>
      
      {/* Focus Mode Overlay */}
      {focusMode && (
        <div className="focus-overlay">
          <div className="focus-ring" />
          <div className="focus-pulse" />
        </div>
      )}
      
      {/* Glassmorphism Overlay */}
      <div className="glass-overlay" />
      
      {/* Content */}
      <div className="content-layer">
        {children}
      </div>
      
      {/* Floating Geometric Elements */}
      <div className="geometric-elements">
        <div className="geo-triangle" />
        <div className="geo-circle" />
        <div className="geo-hexagon" />
        <div className="geo-diamond" />
      </div>
    </div>
  );
};

export default FuturisticBackground;