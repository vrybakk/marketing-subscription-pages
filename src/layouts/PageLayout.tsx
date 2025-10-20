import React from 'react';
import { CloseIcon } from '../components/Icons';

interface PageLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  onClose?: () => void;
  className?: string;
}

const PageLayout = ({
  children,
  onClose = () => {
    window.location.href = 'https://nerd-stud.io';
  },
  className = '',
  ...props
}: PageLayoutProps) => {
  return (
    <div className={`min-h-screen bg-black flex items-center justify-center px-4 relative ${className}`} {...props}>
      <button
        onClick={onClose}
        className='absolute top-6 md:top-10 right-6 md:right-10 z-10 hover:rotate-180 transition-transform duration-300 cursor-pointer'
      >
        <CloseIcon />
      </button>
      <div className='max-w-5xl w-full overflow-y-auto overflow-x-hidden max-md:py-14 page-container hide-scrollbar'>
        {children}
      </div>
    </div>
  );
};

export default PageLayout;
