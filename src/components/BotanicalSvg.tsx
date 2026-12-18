import React from 'react';

interface BotanicalSvgProps {
  className?: string;
}

/**
 * Ilustración botánica minimalista en líneas finas Pearl Perfect (#FBF9E4)
 * con opacidad delicada y fondo completamente transparente.
 */
export function BotanicalSvg({ className = '' }: BotanicalSvgProps) {
  return (
    <svg
      viewBox="0 0 220 190"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Tallo principal curvado */}
      <path
        d="M116 184C112 142 104 106 118 68C124 52 132 39 144 27"
        stroke="#FBF9E4"
        strokeWidth="1.05"
        strokeLinecap="round"
        opacity="0.32"
      />
      {/* Tallo secundario izquierdo */}
      <path
        d="M112 144C92 126 74 108 62 84"
        stroke="#FBF9E4"
        strokeWidth="0.95"
        strokeLinecap="round"
        opacity="0.28"
      />
      {/* Tallo secundario derecho */}
      <path
        d="M112 128C136 118 158 106 176 88"
        stroke="#FBF9E4"
        strokeWidth="0.95"
        strokeLinecap="round"
        opacity="0.26"
      />
      {/* Flor principal superior — pétalos delicados */}
      <g transform="translate(146,26)" opacity="0.36" stroke="#FBF9E4" strokeWidth="1">
        <path d="M0 0C-10 -8 -12 -22 0 -24C12 -22 10 -8 0 0Z" />
        <path d="M0 0C8 -10 22 -12 24 0C22 12 8 10 0 0Z" />
        <path d="M0 0C10 8 12 22 0 24C-12 22 -10 8 0 0Z" />
        <path d="M0 0C-8 10 -22 12 -24 0C-22 -12 -8 -10 0 0Z" />
        <circle cx="0" cy="0" r="3" fill="#FBF9E4" fillOpacity="0.35" stroke="none" />
      </g>
      {/* Capullo izquierdo */}
      <g transform="translate(60,80)" opacity="0.3" stroke="#FBF9E4" strokeWidth="0.95">
        <path d="M0 0C-14 -2 -20 -14 -14 -22C-5 -20 1 -11 0 0Z" />
        <path d="M0 0C2 -14 14 -20 22 -14C20 -5 11 1 0 0Z" />
        <circle cx="1" cy="-2" r="2" fill="#FBF9E4" fillOpacity="0.3" stroke="none" />
      </g>
      {/* Hojas finas */}
      <path
        d="M111 152C95 152 82 146 76 135C91 134 103 140 111 152Z"
        stroke="#FBF9E4"
        strokeWidth="0.95"
        opacity="0.26"
      />
      <path
        d="M113 102C127 96 142 96 150 105C136 112 124 111 113 102Z"
        stroke="#FBF9E4"
        strokeWidth="0.95"
        opacity="0.26"
      />
      <path
        d="M108 118C92 114 82 106 78 96C91 98 102 106 108 118Z"
        stroke="#FBF9E4"
        strokeWidth="0.9"
        opacity="0.22"
      />
      <path
        d="M176 88C184 78 192 74 202 74C198 84 188 90 176 88Z"
        stroke="#FBF9E4"
        strokeWidth="0.95"
        opacity="0.28"
      />
      <path
        d="M164 100C170 110 178 116 188 116C186 106 176 100 164 100Z"
        stroke="#FBF9E4"
        strokeWidth="0.9"
        opacity="0.22"
      />
      {/* Detalles sutiles de puntos finos */}
      <circle cx="96" cy="54" r="1.4" fill="#FBF9E4" opacity="0.24" />
      <circle cx="186" cy="48" r="1.3" fill="#FBF9E4" opacity="0.22" />
      <circle cx="44" cy="118" r="1.2" fill="#FBF9E4" opacity="0.2" />
    </svg>
  );
}
