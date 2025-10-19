import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import AnimatedButton from '../components/AnimatedButton.js';
import { CloseIcon } from '../components/Icons.js';
import { H4, H5, H6, Paragraph, TextSm } from '../components/Typography.js';
import type { ApiResponse } from '../types/index.js';
import './index.css';

function ResubscribePage() {
  const [email, setEmail] = useState('');
  const [listId, setListId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    let search = window.location.search;

    if (search.includes('?') && search.indexOf('?', 1) !== -1) {
      search = search.replace(/(\?[^?]*)\?/, '$1&');
    }

    const urlParams = new URLSearchParams(search);
    const emailParam = urlParams.get('email');
    const listIdParam = urlParams.get('listId');

    if (!listIdParam) {
      console.error('Missing listId parameter');
      window.location.href = 'https://nerd-stud.io';
      return;
    }

    if (emailParam) {
      setEmail(emailParam);
    }
    if (listIdParam) {
      setListId(listIdParam);
    }

    if (emailParam && listIdParam) {
      handleResubscribeWithParams(emailParam, listIdParam);
    } else {
      console.error('Missing required parameters:', { emailParam, listIdParam });
    }
  }, []);

  const handleResubscribeWithParams = async (emailParam: string, listIdParam: string) => {
    if (!emailParam || !listIdParam) {
      console.error('Missing email or listId:', { emailParam, listIdParam });
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      const requestData = {
        email: emailParam,
        listId: listIdParam,
      };

      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const data: ApiResponse = await response.json();

      if (data.success) {
        setIsSuccess(true);
        setMessage('You have been successfully resubscribed to our newsletter!');

        setTimeout(() => {
          window.location.href = 'https://nerd-stud.io';
        }, 800000);
      } else {
        setIsSuccess(false);
        setMessage(data.message || 'An error occurred. Please try again.');
      }
    } catch (error) {
      setIsSuccess(false);
      setMessage('An error occurred. Please try again.');
      console.error('Resubscribe error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResubscribe = async () => {
    if (!email || !listId) return;
    await handleResubscribeWithParams(email, listId);
  };

  return (
    <div
      className='min-h-screen flex items-center justify-center px-4 relative'
      style={{ backgroundColor: 'var(--color-black)' }}
    >
      <button
        onClick={() => (window.location.href = 'https://nerd-stud.io')}
        className='absolute top-6 right-6 z-10 hover:rotate-180 transition-transform duration-300 cursor-pointer'
      >
        <CloseIcon />
      </button>
      <div className='max-w-5xl w-full overflow-y-auto overflow-x-hidden max-md:py-14'>
        <div className='mb-8'>
          <H4 className='text-white'>Welcome back! 🎉</H4>
        </div>

        <div className='md:pl-10 space-y-6'>
          {isLoading ? (
            <div className='text-center'>
              <H6 className='text-white'>Resubscribing you...</H6>
            </div>
          ) : isSuccess ? (
            <div className='bg-green-900/20 border border-green-500/30 rounded-lg p-4 mb-6'>
              <H5 className='text-white mb-4'>Thank you for resubscribing!</H5>
              <Paragraph className='text-white text-sm mb-2'>
                You can expect to receive our next newsletter soon.
              </Paragraph>
              <Paragraph className='text-white text-sm'>Redirecting you to our website in a few seconds...</Paragraph>
            </div>
          ) : (
            <div className='space-y-6'>
              <div className='bg-red-900/20 border border-red-500/30 rounded-lg p-4 mb-6'>
                <Paragraph className='text-white text-sm mb-2'>
                  <strong>Something went wrong</strong>
                </Paragraph>
                <Paragraph className='text-white text-sm'>
                  We couldn't resubscribe you at this time. Please try again later.
                </Paragraph>
              </div>

              <div className='text-center'>
                <H6 className='text-white mb-4'>{message}</H6>
                <AnimatedButton
                  onClick={handleResubscribe}
                  label='TRY - AGAIN - '
                  disabled={isLoading}
                  isLoading={isLoading}
                />
              </div>
            </div>
          )}

          <div className='mt-5 w-fit text-right ml-auto'>
            <TextSm className='text-white'>Need help or have questions?</TextSm>
            <a href='mailto:vamos@nerd-stud.io' className='group inline-block transition-colors duration-300 '>
              <TextSm className='text-white group-hover:text-[var(--color-primary)] flex items-center justify-end space-x-1'>
                <span>📩</span>
                <span className='underline'>vamos@nerd-stud.io</span>
              </TextSm>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

let root: ReturnType<typeof createRoot> | null = null;

function start() {
  const container = document.getElementById('root');
  if (!container) return;

  if (!root) {
    root = createRoot(container);
  }
  root.render(<ResubscribePage />);
}

if (!root) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
}
