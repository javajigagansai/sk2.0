import React from 'react';

export const Logo = ({ variant = 'horizontal', showTagline = false, className = '', scrolled = false }) => {
  if (variant === 'vertical') {
    return (
      <div className={`flex flex-col items-center text-center ${className}`}>
        <img
          src="/logo.png"
          className="h-20 w-auto object-contain"
          alt="SK Smart Investments"
        />
        {showTagline && (
          <p className="text-[10px] text-slate-400 font-bold tracking-wider mt-1 uppercase">
            Insurance & Investments Specialist
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-start ${className}`}>
      <img
        src="/logo.png" 
        className={`${scrolled ? 'h-6 sm:h-7' : 'h-8 sm:h-10'} w-auto object-contain transition-all duration-300`} 
        alt="SK Smart Investments" 
      />
      {showTagline && (
        <p className="text-[9px] text-slate-400 font-semibold mt-1">
          Insurance & Investments Specialist
        </p>
      )}
    </div>
  );
};

export default Logo;
