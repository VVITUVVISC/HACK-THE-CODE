import { motion } from 'framer-motion';

export function CLogo({ className = 'h-12 w-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <polygon points="32,4 57,18 57,46 32,60 7,46 7,18" fill="#00599C" />
      <polygon points="32,4 57,18 57,46 32,32" fill="#004482" />
      <polygon points="32,32 57,46 32,60 7,46" fill="#004D92" />
      <path
        d="M42.8 39.2C40.1 42.9 36.2 45 31.6 45C24.1 45 18.4 39.3 18.4 32C18.4 24.7 24.1 19 31.6 19C36.3 19 40.3 21.3 42.9 25L36.2 28.8C34.9 26.8 33.4 25.8 31.5 25.8C27.9 25.8 25.4 28.5 25.4 32C25.4 35.5 27.9 38.2 31.5 38.2C33.5 38.2 35.1 37.2 36.4 35.2L42.8 39.2Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function JavaLogo({ className = 'h-12 w-12', animateSteam = true }: { className?: string; animateSteam?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <motion.path
        d="M27 25C24 21 31 18 28 13"
        fill="none"
        stroke="#FF8239"
        strokeWidth="2.8"
        strokeLinecap="round"
        animate={animateSteam ? { y: [0, -2.5, 0], opacity: [0.65, 1, 0.65] } : undefined}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.path
        d="M35 23C33 19 39 16 36 10"
        fill="none"
        stroke="#FFAB69"
        strokeWidth="2.8"
        strokeLinecap="round"
        animate={animateSteam ? { y: [0, -3, 0], opacity: [0.5, 1, 0.5] } : undefined}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
      />
      <path d="M18 30H44V39C44 45 38.5 49 31 49C23.5 49 18 45 18 39V30Z" fill="#EA2D2E" />
      <path d="M44 32H47.5C50 32 51.5 33.8 51.5 36.2C51.5 38.6 50 40.5 47.5 40.5H44" fill="none" stroke="#F89820" strokeWidth="3" />
      <ellipse cx="31" cy="52" rx="17" ry="3.2" fill="#5382A1" />
      <ellipse cx="31" cy="54.5" rx="13" ry="2.2" fill="#FF8239" opacity="0.7" />
    </svg>
  );
}

export function PythonLogo({ className = 'h-12 w-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path
        d="M31.6 10C20.9 10 21.6 14.7 21.6 14.7V19.6H31.8V21.1H17.5C17.5 21.1 10.6 20.3 10.6 31.2C10.6 42.1 16.6 41.7 16.6 41.7H20.2V36.4C20.2 36.4 20 30.4 26.1 30.4H36.3C36.3 30.4 42 30.5 42 24.9V15.5C42 15.5 42.9 10 31.6 10ZM26 13.2C27 13.2 27.9 14 27.9 15.1C27.9 16.1 27 17 26 17C24.9 17 24.1 16.1 24.1 15.1C24.1 14 24.9 13.2 26 13.2Z"
        fill="#3776AB"
      />
      <path
        d="M32.4 54C43.1 54 42.4 49.3 42.4 49.3V44.4H32.2V42.9H46.5C46.5 42.9 53.4 43.7 53.4 32.8C53.4 21.9 47.4 22.3 47.4 22.3H43.8V27.6C43.8 27.6 44 33.6 37.9 33.6H27.7C27.7 33.6 22 33.5 22 39.1V48.5C22 48.5 21.1 54 32.4 54ZM38 50.8C37 50.8 36.1 50 36.1 48.9C36.1 47.9 37 47 38 47C39.1 47 39.9 47.9 39.9 48.9C39.9 50 39.1 50.8 38 50.8Z"
        fill="#FFD43B"
      />
    </svg>
  );
}
