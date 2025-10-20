import React from 'react';
import AnimatedText from './AnimatedText';
import { ArrowIcon, SpinnerIcon } from './Icons';

interface EmailInputProps {
  email: string;
  onChange: (email: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
  placeholder?: string;
  className?: string;
  delay?: number;
  immediate?: boolean;
}

const EmailInput = ({
  email,
  onChange,
  onSubmit,
  isLoading,
  placeholder = 'example@mail.com',
  className = '',
  delay = 0,
  immediate = false,
}: EmailInputProps) => {
  return (
    <AnimatedText delay={delay} immediate={immediate}>
      <div className={`relative flex w-full ${className}`}>
        <input
          type='email'
          id='email'
          value={email}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required
          className='flex-1 w-full bg-transparent border-0 border-b-2 border-white text-white placeholder-white/30 focus:border-primary focus:outline-none py-2 px-0 pr-10'
        />
        <div className='text-white absolute right-2.5 top-0 bottom-0 my-auto h-fit'>
          {isLoading ? (
            <SpinnerIcon width={18} height={18} className='animate-spin' />
          ) : (
            <button type='submit' className='cursor-pointer' onClick={(e) => onSubmit(e)}>
              <ArrowIcon width={10} height={10} />
            </button>
          )}
        </div>
      </div>
    </AnimatedText>
  );
};

export default EmailInput;
