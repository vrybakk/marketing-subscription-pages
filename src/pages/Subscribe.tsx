import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowIcon, CloseIcon, SpinnerIcon } from '../components/Icons.js';
import { H4, H5, H6, Paragraph, TextSm } from '../components/Typography.js';
import type { ApiResponse, SubscribeRequest } from '../types/index.js';
import './index.css';

function SubscribePage() {
  const [email, setEmail] = useState('');
  const [listId, setListId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const emailParam = urlParams.get('email');
    const listIdParam = urlParams.get('listId');

    if (emailParam) {
      setEmail(emailParam);
    }
    if (listIdParam) {
      setListId(listIdParam);
    } else {
      window.location.href = 'https://nerd-stud.io';
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    if (!email) {
      setMessage('Email is required');
      setIsLoading(false);
      return;
    }

    try {
      const requestData: SubscribeRequest = {
        email,
        listId,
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
        setMessage(data.message);
        setEmail('');
        setTimeout(() => {
          window.location.href = 'https://nerd-stud.io';
        }, 10000);
      } else {
        setIsSuccess(false);
        setMessage(data.message);
      }
    } catch (error) {
      setIsSuccess(false);
      setMessage('An error occurred. Please try again.');
      console.error('Subscribe error:', error);
    } finally {
      setIsLoading(false);
    }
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
          <H4 className='text-white'>Subscribe to get smarter digital ideas.</H4>
        </div>

        <div className='md:pl-10 flex flex-col md:flex-row gap-10 items-center'>
          <div className='w-3/5'>
            <Paragraph className='text-white mb-7'>
              We share what's working in digital today — insights, tools, and real project learnings.
            </Paragraph>
            <Paragraph className='text-white'>
              As a subscriber, you'll also get access to limited-time offers, beta launches, and creative collaborations
              from our studio.
            </Paragraph>
          </div>

          {!isSuccess ? (
            <form onSubmit={handleSubmit} className='pl-10 py-6 space-y-6 min-w-56 w-2/5'>
              <div className='flex flex-col items-start gap-4'>
                <H5 className='text-white text-left'>Newsletter</H5>
                <div className='relative flex w-full'>
                  <input
                    type='email'
                    id='email'
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder='example@mail.com'
                    required
                    className='flex-1 w-full bg-transparent border-0 border-b-2 border-white text-white placeholder-white/30 focus:border-[var(--color-primary)] focus:outline-none py-2 px-0  pr-10'
                  />
                  <div className='text-white absolute right-2.5 top-0 bottom-0 my-auto h-fit'>
                    {isLoading ? (
                      <SpinnerIcon width={18} height={18} className='animate-spin' />
                    ) : (
                      <button type='submit' className='cursor-pointer'>
                        <ArrowIcon width={10} height={10} />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {listId && <input type='hidden' name='listId' value={listId} />}

              {message && <div className={`text-sm ${isSuccess ? 'text-green-400' : 'text-red-400'}`}>{message}</div>}
            </form>
          ) : (
            <div className='text-left'>
              <H6 className='text-white mb-2'>Welcome to nerds community!</H6>
              <TextSm className='text-white mb-2'>You've been successfully subscribed to our newsletter.</TextSm>
              <TextSm className='text-white'>Redirecting you to our website in a few seconds...</TextSm>
            </div>
          )}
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
  root.render(<SubscribePage />);
}

if (!root) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
}
