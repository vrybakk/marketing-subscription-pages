import React from 'react';
import { CloseIcon } from '../components/Icons';

interface PageLayoutProps {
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
}: PageLayoutProps) => {
  return (
    <div
      className={`min-h-screen flex items-center justify-center px-4 relative ${className}`}
      style={{ backgroundColor: 'var(--color-black)' }}
    >
      <button
        onClick={onClose}
        className='absolute top-6 right-6 z-10 hover:rotate-180 transition-transform duration-300 cursor-pointer'
      >
        <CloseIcon />
      </button>
      <div className='max-w-5xl w-full overflow-y-auto overflow-x-hidden max-md:py-14'>{children}</div>
    </div>
  );
};

export default PageLayout;
