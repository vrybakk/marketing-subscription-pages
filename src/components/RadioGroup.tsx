import AnimatedText from './AnimatedText';
import { H6 } from './Typography';

interface RadioGroupProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  name: string;
  className?: string;
  delay?: number;
  immediate?: boolean;
}

const RadioGroup = ({
  options,
  value,
  onChange,
  name,
  className = '',
  delay = 0,
  immediate = false,
}: RadioGroupProps) => {
  return (
    <AnimatedText delay={delay} immediate={immediate}>
      <div className={`space-y-2 w-fit ${className}`}>
        {options.map((option, index) => (
          <label key={index} className='group flex items-center space-x-6 cursor-pointer py-1'>
            <div className='w-5 min-w-5 h-5 min-h-5 border border-white/30 rounded flex items-center justify-center group-hover:border-primary'>
              {value === option && <span>✅</span>}
            </div>
            <H6 className='text-white text-left'>{option}</H6>
            <input
              type='radio'
              name={name}
              value={option}
              checked={value === option}
              onChange={(e) => onChange(e.target.value)}
              className='hidden'
            />
          </label>
        ))}
      </div>
    </AnimatedText>
  );
};

export default RadioGroup;
