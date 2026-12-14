import { motion } from 'framer-motion';

export function MiniRobotBadge({ className = '' }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 44 44"
      className={`h-9 w-9 shrink-0 ${className}`}
      animate={{ y: [0, -2.5, 0] }}
      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* Antenna */}
      <line x1="22" y1="7" x2="22" y2="12" stroke="#FF8239" strokeWidth="2.5" />
      <circle cx="22" cy="5.5" r="2.5" fill="#FF8239" />
      {/* Metallic White Head */}
      <rect x="7" y="11" width="30" height="22" rx="7" fill="#F7F4EE" stroke="#FF8239" strokeWidth="1.5" />
      {/* Glass Visor */}
      <rect x="10.5" y="14.5" width="23" height="14" rx="4" fill="#09090A" />
      {/* Glowing LED Eyes */}
      <motion.rect
        x="14.5"
        y="18.5"
        width="4"
        height="6"
        rx="1.5"
        fill="#FF9D56"
        animate={{ scaleY: [1, 1, 0.15, 1] }}
        transition={{ duration: 3.4, repeat: Infinity, times: [0, 0.92, 0.96, 1] }}
        style={{ transformOrigin: '16.5px 21.5px' }}
      />
      <motion.rect
        x="25.5"
        y="18.5"
        width="4"
        height="6"
        rx="1.5"
        fill="#FF9D56"
        animate={{ scaleY: [1, 1, 0.15, 1] }}
        transition={{ duration: 3.4, repeat: Infinity, times: [0, 0.92, 0.96, 1] }}
        style={{ transformOrigin: '27.5px 21.5px' }}
      />
      {/* Orange Smile */}
      <path d="M17 26.5 Q22 29 27 26.5" fill="none" stroke="#FF8239" strokeWidth="1.8" strokeLinecap="round" />
      {/* Base */}
      <rect x="14" y="34" width="16" height="5" rx="2.5" fill="#191512" stroke="#FF8239" strokeWidth="1.2" />
    </motion.svg>
  );
}

export function CompanionBugBotIcon({ className = '' }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 48 48"
      className={`h-10 w-10 shrink-0 ${className}`}
      animate={{ y: [0, -4, 0], rotate: [-3, 3, -3] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* Translucent Wings */}
      <motion.ellipse
        cx="11"
        cy="22"
        rx="7"
        ry="4"
        fill="#FFAB69"
        fillOpacity="0.35"
        stroke="#FF8239"
        strokeWidth="1"
        animate={{ rotate: [-14, 14, -14] }}
        transition={{ duration: 0.35, repeat: Infinity }}
        style={{ transformOrigin: '16px 22px' }}
      />
      <motion.ellipse
        cx="37"
        cy="22"
        rx="7"
        ry="4"
        fill="#FFAB69"
        fillOpacity="0.35"
        stroke="#FF8239"
        strokeWidth="1"
        animate={{ rotate: [14, -14, 14] }}
        transition={{ duration: 0.35, repeat: Infinity }}
        style={{ transformOrigin: '32px 22px' }}
      />
      {/* Antennas */}
      <line x1="18" y1="11" x2="15" y2="5" stroke="#FF8239" strokeWidth="2" />
      <line x1="30" y1="11" x2="33" y2="5" stroke="#FF8239" strokeWidth="2" />
      <circle cx="15" cy="5" r="2" fill="#FFAB69" />
      <circle cx="33" cy="5" r="2" fill="#FFAB69" />
      {/* Metallic Black & Orange Shell */}
      <rect x="14" y="13" width="20" height="22" rx="8" fill="#191512" stroke="#FF8239" strokeWidth="1.8" />
      <rect x="16" y="23" width="16" height="9" rx="4" fill="#FF8239" fillOpacity="0.22" />
      {/* LED Eyes */}
      <circle cx="19.5" cy="19" r="2.2" fill="#FF9D56" />
      <circle cx="28.5" cy="19" r="2.2" fill="#FF9D56" />
      {/* Robotic Legs */}
      <path d="M14 27 L9 30 M14 31 L10 35 M34 27 L39 30 M34 31 L38 35" stroke="#FF9959" strokeWidth="1.8" strokeLinecap="round" />
    </motion.svg>
  );
}
