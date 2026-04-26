// src/components/AuthCard.jsx
export function AuthCard({ children, title, subtitle }) {
  return (
    <div className="w-full max-w-md mx-auto p-8 rounded-2xl glass-card flex flex-col items-center relative overflow-hidden transition-all duration-500 ease-in-out transform">
      {/* Subtle background glow */}
      <div className="absolute top-[-50px] left-1/2 -translate-x-1/2 w-48 h-48 bg-indigo-500/20 blur-[80px] rounded-full pointer-events-none" />
      
      <div className="relative z-10 w-full">
        {title && (
          <h2 className="text-3xl font-bold text-center mb-2 tracking-tight bg-gradient-to-br from-white to-slate-400 bg-clip-text text-transparent">
            {title}
          </h2>
        )}
        {subtitle && (
          <p className="text-slate-400 text-center mb-8 text-sm">
            {subtitle}
          </p>
        )}
        {children}
      </div>
    </div>
  );
}
