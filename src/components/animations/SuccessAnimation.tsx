'use client';

import { ConfettiEffect } from './Confetti';

export function SuccessAnimation() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-white z-50">
      <ConfettiEffect />

      <div className="text-center px-4 animate-fade-in">
        {/* Animated checkmark */}
        <svg
          className="w-24 h-24 mx-auto mb-8"
          viewBox="0 0 100 100"
          fill="none"
        >
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke="#0071E3"
            strokeWidth="3"
            className="animate-draw-circle"
          />
          <path
            d="M30 50L45 65L70 35"
            stroke="#0071E3"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-draw-check"
          />
        </svg>

        <h1
          className="text-4xl md:text-5xl font-semibold text-apple-text-primary font-heading mb-4 animate-slide-up"
        >
          Proposal Accepted
        </h1>
        <p
          className="text-xl text-apple-text-secondary animate-slide-up animation-delay-200 mb-10"
        >
          Thank you for your signature and payment.
        </p>

        <button
          onClick={() => window.print()}
          className="px-8 py-3.5 bg-apple-accent text-white font-medium rounded-xl hover:opacity-90 transition text-lg animate-slide-up animation-delay-400"
        >
          Download PDF
        </button>
      </div>
    </div>
  );
}
