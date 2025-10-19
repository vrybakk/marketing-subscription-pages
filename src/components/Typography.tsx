import type { ReactNode } from 'react';

interface TypographyProps {
  children: ReactNode;
  className?: string;
}

export const H1 = ({ children, className = '' }: TypographyProps) => (
  <h1 className={`text-[80px] font-bold leading-[100%] ${className}`}>{children}</h1>
);

export const H2 = ({ children, className = '' }: TypographyProps) => (
  <h2 className={`text-[55px] font-bold leading-[68px] ${className}`}>{children}</h2>
);

export const H3 = ({ children, className = '' }: TypographyProps) => (
  <h3 className={`text-[50px] font-bold leading-[62px] ${className}`}>{children}</h3>
);

export const H4 = ({ children, className = '' }: TypographyProps) => (
  <h4 className={`text-[40px] font-bold leading-[50px] ${className}`}>{children}</h4>
);

export const H5 = ({ children, className = '' }: TypographyProps) => (
  <h5 className={`text-[20px] font-semibold leading-[25px] ${className}`}>{children}</h5>
);

export const H6 = ({ children, className = '' }: TypographyProps) => (
  <h6 className={`text-xs font-semibold leading-[15px] ${className}`}>{children}</h6>
);

export const TextXs = ({ children, className = '' }: TypographyProps) => (
  <p className={`text-xs font-light leading-[150%] ${className}`}>{children}</p>
);

export const TextSm = ({ children, className = '' }: TypographyProps) => (
  <p className={`text-sm font-light leading-[150%] ${className}`}>{children}</p>
);

export const TextBase = ({ children, className = '' }: TypographyProps) => (
  <p className={`text-base font-light leading-[152%] ${className}`}>{children}</p>
);

export const Paragraph = TextBase;
