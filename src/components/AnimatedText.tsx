import { animated, useSpring } from '@react-spring/web';
import React, { useEffect, useState } from 'react';

interface AnimatedTextProps {
  children: React.ReactNode;
  delay?: number;
  immediate?: boolean;
  className?: string;
}

const AnimatedText = ({ children, delay = 0, immediate = false, className = '' }: AnimatedTextProps) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (immediate) {
      setIsVisible(true);
      return;
    }

    const timer = setTimeout(() => {
      setIsVisible(true);
    }, delay);

    return () => clearTimeout(timer);
  }, [delay, immediate]);

  const springProps = useSpring({
    opacity: isVisible ? 1 : 0,
    transform: isVisible ? 'translateY(0px)' : 'translateY(20px)',
    config: {
      tension: 100,
      friction: 20,
      mass: 1,
    },
  });

  return (
    <animated.div style={springProps} className={className}>
      {children}
    </animated.div>
  );
};

export default AnimatedText;
