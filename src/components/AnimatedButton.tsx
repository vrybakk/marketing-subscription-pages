import AnimatedText from './AnimatedText';
import { ArrowIcon } from './Icons';
import RoundedText from './RoundedText';

interface AnimatedButtonProps {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  isLoading?: boolean;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  delay?: number;
  immediate?: boolean;
}

const AnimatedButton = ({
  label,
  onClick,
  disabled = false,
  isLoading = false,
  className = '',
  type = 'button',
  delay = 0,
  immediate = false,
}: AnimatedButtonProps) => {
  return (
    <AnimatedText delay={delay} immediate={immediate}>
      <div className='circle-button hover-anim'>
        <button
          type={type}
          onClick={onClick}
          disabled={disabled || isLoading}
          className={`cursor-pointer uppercase text-3xl relative w-full h-full rounded-full flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 ${className}`}
        >
          <RoundedText label={label} />
          <div className='in-circle text-center absolute'>
            <ArrowIcon className='text-white' width={24} height={24} />
          </div>
        </button>
      </div>
    </AnimatedText>
  );
};

export default AnimatedButton;
