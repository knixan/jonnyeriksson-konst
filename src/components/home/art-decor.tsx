import { cn } from "@/lib/utils";

/* Dekor för startsidan: målade drag, färgprover och tejp. Allt är rent
dekorativt (aria-hidden) och färgas med temats tokens via fill-/bg-klasser,
aldrig med hexkoder. Formerna för rivna kanter och penseldrag finns som
CSS-klasser i globals.css (.torn-*, .brush-line, .paint-patch …). */

// Ett svepande, avsmalnande penseldrag med torra borststrån – som när
// konstnären torkat av penseln i hörnet av papperet.
export function BrushSwash({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 120"
      aria-hidden="true"
      className={cn("pointer-events-none", className)}
    >
      <path d="M6 112C42 78 98 40 232 6C178 36 112 70 14 118Z" />
      <path
        d="M30 116C70 88 120 60 210 28C160 56 104 86 36 120Z"
        opacity="0.55"
      />
      <path
        d="M58 118C96 96 140 74 196 52C150 78 108 98 64 120Z"
        opacity="0.35"
      />
    </svg>
  );
}

// Några bredare, genomskinliga drag i lager, som en målad yta i kanten.
export function PaintSmear({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 160"
      aria-hidden="true"
      className={cn("pointer-events-none", className)}
    >
      <path
        d="M8 60C40 34 96 22 168 30C186 34 192 46 178 52C120 62 70 74 20 96C4 100 -2 72 8 60Z"
        opacity="0.5"
      />
      <path
        d="M14 104C58 82 118 70 180 74C194 78 190 92 176 94C126 100 74 112 26 134C8 140 2 114 14 104Z"
        opacity="0.35"
      />
    </svg>
  );
}

// Tre färgklickar från paletten, som provmålningar på kanten av ett papper.
export function PaintSwatches({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none flex gap-2", className)}
    >
      <span className="paint-blob size-7 rotate-12 bg-ochre/80" />
      <span className="paint-blob size-6 -rotate-6 bg-sage/80" />
      <span className="paint-blob size-5 rotate-45 bg-cta/70" />
    </div>
  );
}

// Bit målartejp som "håller fast" ett papperslager.
export function Tape({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("tape pointer-events-none block h-7 w-24", className)}
    />
  );
}
