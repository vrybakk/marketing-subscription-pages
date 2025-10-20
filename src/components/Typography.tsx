import type { ReactNode } from 'react';
import AnimatedText from './AnimatedText';

interface TypographyProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
}

export const H1 = ({ children, className = '', delay = 0, immediate = false }: TypographyProps) => (
  <AnimatedText delay={delay} immediate={immediate}>
    <h1 className={`text-[80px] font-bold leading-[100%] ${className}`}>{children}</h1>
  </AnimatedText>
);

export const H2 = ({ children, className = '', delay = 0, immediate = false }: TypographyProps) => (
  <AnimatedText delay={delay} immediate={immediate}>
    <h2 className={`text-[55px] font-bold leading-[68px] ${className}`}>{children}</h2>
  </AnimatedText>
);

export const H3 = ({ children, className = '', delay = 0, immediate = false }: TypographyProps) => (
  <AnimatedText delay={delay} immediate={immediate}>
    <h3 className={`text-[50px] font-bold leading-[62px] ${className}`}>{children}</h3>
  </AnimatedText>
);

export const H4 = ({ children, className = '', delay = 0, immediate = false }: TypographyProps) => (
  <AnimatedText delay={delay} immediate={immediate}>
    <h4 className={`text-[40px] font-bold leading-[50px] ${className}`}>{children}</h4>
  </AnimatedText>
);

export const H5 = ({ children, className = '', delay = 0, immediate = false }: TypographyProps) => (
  <AnimatedText delay={delay} immediate={immediate}>
    <h5 className={`text-[20px] font-semibold leading-[25px] ${className}`}>{children}</h5>
  </AnimatedText>
);

export const H6 = ({ children, className = '', delay = 0, immediate = false }: TypographyProps) => (
  <AnimatedText delay={delay} immediate={immediate}>
    <h6 className={`text-xs font-semibold leading-[15px] ${className}`}>{children}</h6>
  </AnimatedText>
);

export const TextXs = ({ children, className = '', delay = 0, immediate = false }: TypographyProps) => (
  <AnimatedText delay={delay} immediate={immediate}>
    <p className={`text-xs font-light leading-[150%] ${className}`}>{children}</p>
  </AnimatedText>
);

export const TextSm = ({ children, className = '', delay = 0, immediate = false }: TypographyProps) => (
  <AnimatedText delay={delay} immediate={immediate}>
    <p className={`text-sm font-light leading-[150%] ${className}`}>{children}</p>
  </AnimatedText>
);

export const TextBase = ({ children, className = '', delay = 0, immediate = false }: TypographyProps) => (
  <AnimatedText delay={delay} immediate={immediate}>
    <p className={`text-base font-light leading-[152%] ${className}`}>{children}</p>
  </AnimatedText>
);

export const Paragraph = TextBase;
