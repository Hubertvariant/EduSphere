import { motion } from 'motion/react';
import { AvatarConfig } from '../types';

interface SVGMonsterProps {
  avatar: AvatarConfig;
  size?: number;
  animate?: boolean;
}

export const MONSTER_COLORS = [
  { name: 'Mojo Verde', hex: '#4CAF50', bg: 'bg-green-500' },
  { name: 'Bubble Azul', hex: '#2196F3', bg: 'bg-blue-500' },
  { name: 'Spike Roxo', hex: '#9C27B0', bg: 'bg-purple-500' },
  { name: 'Sunny Amarelo', hex: '#FFEB3B', bg: 'bg-yellow-400' },
  { name: 'Rusty Laranja', hex: '#FF9800', bg: 'bg-orange-500' },
  { name: 'Berry Rosa', hex: '#E91E63', bg: 'bg-pink-500' },
  { name: 'Teal Turbo', hex: '#00BCD4', bg: 'bg-cyan-500' }
];

export const EYE_OPTIONS = [
  { label: 'Cíclope (1 Olho)', value: 1 },
  { label: 'Normal (2 Olhos)', value: 2 },
  { label: 'Três Olhos', value: 3 }
];

export const MOUTH_OPTIONS = [
  { label: 'Sorriso Amigável', value: 'smile' as const },
  { label: 'Gracioso com Presas', value: 'fangs' as const },
  { label: 'Supreso (Oh!)', value: 'open' as const },
  { label: 'Sério / Neutro', value: 'flat' as const }
];

export const HORN_OPTIONS = [
  { label: 'Sem Chifres', value: 0 },
  { label: 'Chifre Único', value: 1 },
  { label: 'Dois Chifres', value: 2 }
];

export const ACCESSORY_OPTIONS = [
  { label: 'Sem Acessório', value: 'none' as const },
  { label: 'Óculos de Sol Estiloso', value: 'sunglasses' as const },
  { label: 'Coroa Imperial', value: 'crown' as const },
  { label: 'Chapéu de Mago', value: 'wizard' as const },
  { label: 'Aura Radiante', value: 'halo' as const },
  { label: 'Chapéu de Festa 🎉', value: 'party' as const }
];

export function SVGMonster({ avatar, size = 80, animate = true }: SVGMonsterProps) {
  const { bodyColor, eyes, mouth, horns, accessory, level } = avatar;

  // Scale factor based on evolution level
  const scale = level === 1 ? 1 : level === 2 ? 1.15 : 1.3;

  return (
    <motion.div
      style={{ width: size * scale, height: size * scale }}
      className="relative flex items-center justify-center select-none"
      animate={animate ? {
        y: [0, -4, 0],
        rotate: [0, 1, -1, 0]
      } : {}}
      transition={animate ? {
        duration: 3 + Math.random(),
        repeat: Infinity,
        ease: "easeInOut"
      } : {}}
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-md"
      >
        {/* Glow behind level 3 monsters */}
        {level >= 3 && (
          <defs>
            <radialGradient id="glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF59D" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#FFF59D" stopOpacity="0" />
            </radialGradient>
          </defs>
        )}

        {level >= 3 && (
          <circle cx="50" cy="50" r="45" fill="url(#glow)" className="animate-pulse" />
        )}

        {/* Wings for Level 2 and 3 */}
        {level >= 2 && (
          <g id="wings" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.5">
            {/* Left wing */}
            <path d="M 25 55 C 5 50, 0 35, 12 28 C 18 25, 26 32, 28 42 Z" />
            <path d="M 23 48 C 10 42, 8 30, 18 26 C 24 24, 28 32, 28 42" />
            
            {/* Right wing */}
            <path d="M 75 55 C 95 50, 100 35, 88 28 C 82 25, 74 32, 72 42 Z" />
            <path d="M 77 48 C 90 42, 92 30, 82 26 C 76 24, 72 32, 72 42" />
          </g>
        )}

        {/* Horns */}
        <g id="horns" fill="#FF8A80" stroke="#FF5252" strokeWidth="1.5">
          {horns === 1 && (
            <path d="M 50 15 L 45 28 Q 50 24 55 28 Z" />
          )}
          {horns === 2 && (
            <>
              {/* Left Horn */}
              <path d="M 32 18 Q 20 12, 24 28 Q 30 26, 36 28 Z" />
              {/* Right Horn */}
              <path d="M 68 18 Q 80 12, 76 28 Q 70 26, 64 28 Z" />
            </>
          )}
        </g>

        {/* Body Blob */}
        <path
          d="M 25 50 C 25 30, 35 22, 50 22 C 65 22, 75 30, 75 50 C 75 75, 65 82, 50 82 C 35 82, 25 75, 25 50 Z"
          fill={bodyColor}
          stroke="#374151"
          strokeWidth="2"
        />

        {/* Feet */}
        <g id="feet" fill={bodyColor} stroke="#374151" strokeWidth="2">
          {/* Left Foot */}
          <ellipse cx="38" cy="80" rx="8" ry="5" />
          {/* Right Foot */}
          <ellipse cx="62" cy="80" rx="8" ry="5" />
        </g>

        {/* Arms */}
        <g id="arms" fill={bodyColor} stroke="#374151" strokeWidth="2">
          {/* Left Arm */}
          <path d="M 26 55 C 15 57, 12 48, 16 44" strokeLinecap="round" />
          {/* Right Arm */}
          <path d="M 74 55 C 85 57, 88 48, 84 44" strokeLinecap="round" />
        </g>

        {/* Eyes Renders */}
        <g id="eyes">
          {eyes === 1 && (
            <g>
              <circle cx="50" cy="42" r="11" fill="white" stroke="#374151" strokeWidth="2" />
              <circle cx="50" cy="42" r="5" fill="#3B82F6" />
              <circle cx="49" cy="40" r="2" fill="white" />
            </g>
          )}
          {eyes === 2 && (
            <>
              {/* Left eye */}
              <circle cx="41" cy="42" r="8" fill="white" stroke="#374151" strokeWidth="2" />
              <circle cx="41" cy="42" r="4" fill="#10B981" />
              <circle cx="40" cy="40" r="1.5" fill="white" />
              
              {/* Right eye */}
              <circle cx="59" cy="42" r="8" fill="white" stroke="#374151" strokeWidth="2" />
              <circle cx="59" cy="42" r="4" fill="#10B981" />
              <circle cx="58" cy="40" r="1.5" fill="white" />
            </>
          )}
          {eyes === 3 && (
            <>
              {/* Center Main eye */}
              <circle cx="50" cy="38" r="8" fill="white" stroke="#374151" strokeWidth="2" />
              <circle cx="50" cy="38" r="4" fill="#8B5CF6" />
              <circle cx="49" cy="36" r="1.5" fill="white" />

              {/* Left eye */}
              <circle cx="36" cy="44" r="6.5" fill="white" stroke="#374151" strokeWidth="1.8" />
              <circle cx="36" cy="44" r="3" fill="#8B5CF6" />
              <circle cx="35" cy="42.5" r="1" fill="white" />

              {/* Right eye */}
              <circle cx="64" cy="44" r="6.5" fill="white" stroke="#374151" strokeWidth="1.8" />
              <circle cx="64" cy="44" r="3" fill="#8B5CF6" />
              <circle cx="63" cy="42.5" r="1" fill="white" />
            </>
          )}
        </g>

        {/* Mouth */}
        <g id="mouth">
          {mouth === 'smile' && (
            <g>
              {/* Happy Curve */}
              <path d="M 40 56 Q 50 66 60 56" stroke="#374151" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              {/* Cute Tooth */}
              <path d="M 46 57 L 49 61 L 52 57" fill="white" stroke="#374151" strokeWidth="1" />
            </g>
          )}
          {mouth === 'fangs' && (
            <g>
              {/* Wide grin */}
              <path d="M 37 54 Q 50 63 63 54" stroke="#374151" strokeWidth="2.5" fill="none" />
              <path d="M 37 54 Q 50 63 63 54 Z" fill="#EF4444" stroke="#374151" strokeWidth="1.5" />
              {/* Left fang */}
              <path d="M 42 54 L 44 59 L 46 54 Z" fill="white" />
              {/* Right fang */}
              <path d="M 54 54 L 56 59 L 58 54 Z" fill="white" />
            </g>
          )}
          {mouth === 'open' && (
            <g>
              {/* Surprise circle */}
              <circle cx="50" cy="58" r="6" fill="#7F1D1D" stroke="#374151" strokeWidth="2" />
              {/* Cute tongue */}
              <path d="M 47 60 Q 50 63 53 60 Q 50 58 47 60 Z" fill="#F472B6" />
            </g>
          )}
          {mouth === 'flat' && (
            <line x1="42" y1="58" x2="58" y2="58" stroke="#374151" strokeWidth="2.5" strokeLinecap="round" />
          )}
        </g>

        {/* Cheek Blush */}
        <g opacity="0.4">
          <circle cx="33" cy="51" r="3.5" fill="#F43F5E" />
          <circle cx="67" cy="51" r="3.5" fill="#F43F5E" />
        </g>

        {/* Accessories */}
        <g id="accessory">
          {accessory === 'sunglasses' && (
            <g>
              {/* Left Lens */}
              <path d="M 28 39 L 47 39 L 45 47 L 31 47 Z" fill="#111827" stroke="#374151" strokeWidth="1.5" />
              {/* Glasses Glare */}
              <line x1="32" y1="41" x2="38" y2="46" stroke="white" strokeWidth="1" opacity="0.6" />
              {/* Right Lens */}
              <path d="M 53 39 L 72 39 L 69 47 L 55 47 Z" fill="#111827" stroke="#374151" strokeWidth="1.5" />
              {/* Glasses Glare */}
              <line x1="57" y1="41" x2="63" y2="46" stroke="white" strokeWidth="1" opacity="0.6" />
              {/* Connection bridge */}
              <line x1="47" y1="41" x2="53" y2="41" stroke="#111827" strokeWidth="2" />
            </g>
          )}
          {accessory === 'crown' && (
            <g fill="#FBBF24" stroke="#D97706" strokeWidth="1.5">
              <path d="M 35 24 L 38 12 L 44 18 L 50 10 L 56 18 L 62 12 L 65 24 Z" />
              {/* Little crown jewels */}
              <circle cx="38" cy="11" r="1.5" fill="#EF4444" stroke="none" />
              <circle cx="50" cy="9" r="1.5" fill="#3B82F6" stroke="none" />
              <circle cx="62" cy="11" r="1.5" fill="#EF4444" stroke="none" />
            </g>
          )}
          {accessory === 'wizard' && (
            <g stroke="#312E81" strokeWidth="1.5">
              {/* Pointy hat */}
              <path d="M 26 25 L 50 2 L 74 25 Z" fill="#4338CA" />
              {/* Brim */}
              <ellipse cx="50" cy="24" rx="26" ry="3.5" fill="#3730A3" />
              {/* Star details */}
              <path d="M 45 13 L 47 15 L 49 13 L 47 11 Z" fill="#FBBF24" stroke="none" />
              <path d="M 55 18 L 56 19 L 57 18 L 56 17 Z" fill="#FBBF24" stroke="none" />
            </g>
          )}
          {accessory === 'halo' && (
            <g opacity="0.85">
              {/* Golden glowing ring */}
              <ellipse cx="50" cy="12" rx="16" ry="4" fill="none" stroke="#FBBF24" strokeWidth="3" />
              <ellipse cx="50" cy="12" rx="16" ry="4" fill="none" stroke="#FFF59D" strokeWidth="1" />
            </g>
          )}
          {accessory === 'party' && (
            <g stroke="#9D174D" strokeWidth="1">
              <path d="M 38 23 L 50 4 L 62 23 Z" fill="#EC4899" />
              {/* Pom pom */}
              <circle cx="50" cy="3" r="2.5" fill="#FBBF24" stroke="none" />
              {/* Diagonals */}
              <path d="M 42 17 L 55 13" stroke="#FBBF24" strokeWidth="1.5" />
              <path d="M 46 11 L 52 9" stroke="#38BDF8" strokeWidth="1.5" />
            </g>
          )}
        </g>

        {/* Level 3 extra particles around monster */}
        {level >= 3 && (
          <g fill="#FBBF24" opacity="0.9">
            {/* Twinkles */}
            <path d="M 12 30 L 14 32 L 16 30 L 14 28 Z" className="animate-ping" />
            <path d="M 86 32 L 88 34 L 90 32 L 88 30 Z" />
            <path d="M 50 92 L 51.5 93.5 L 53 92 L 51.5 90.5 Z" />
            <path d="M 18 72 L 19 73 L 20 72 L 19 71 Z" />
            <path d="M 82 72 L 83 73 L 84 72 L 83 71 Z" />
          </g>
        )}
      </svg>
    </motion.div>
  );
}
