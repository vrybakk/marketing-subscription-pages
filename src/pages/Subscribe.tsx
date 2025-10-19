import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { ApiResponse, SubscribeRequest } from '../types/index.js';
import './index.css';

function SubscribePage() {
  const [email, setEmail] = useState('');
  const [listId, setListId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    // Get URL parameters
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
        setEmail(''); // Clear form on success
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
    <div className='min-h-screen bg-gray-900 flex items-center justify-center px-4'>
      <div className='max-w-md w-full bg-gray-800 rounded-lg shadow-xl p-8'>
        <div className='text-center mb-8'>
          <h1 className='text-3xl font-bold text-white mb-2'>Subscribe</h1>
          <p className='text-gray-300'>to get smarter digital ideas.</p>
        </div>

        <div className='mb-6'>
          <p className='text-gray-300 text-sm mb-2'>
            We share what's working in digital today — insights, tools, and real project learnings.
          </p>
          <p className='text-gray-300 text-sm'>
            As a subscriber, you'll also get access to limited-time offers, beta launches, and creative collaborations
            from our studio.
          </p>
        </div>

        {!isSuccess ? (
          <form onSubmit={handleSubmit} className='space-y-6'>
            <div>
              <label htmlFor='email' className='block text-sm font-medium text-gray-300 mb-2'>
                Newsletter
              </label>
              <div className='flex'>
                <input
                  type='email'
                  id='email'
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder='example@mail.com'
                  required
                  className='flex-1 bg-transparent border-0 border-b-2 border-gray-600 text-white placeholder-gray-400 focus:border-white focus:outline-none py-2 px-0'
                />
                <button
                  type='submit'
                  disabled={isLoading}
                  className='ml-4 bg-white text-gray-900 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
                >
                  {isLoading ? '...' : '→'}
                </button>
              </div>
            </div>

            {listId && <input type='hidden' name='listId' value={listId} />}

            {message && <div className={`text-sm ${isSuccess ? 'text-green-400' : 'text-red-400'}`}>{message}</div>}
          </form>
        ) : (
          <div className='text-center'>
            <div className='text-green-400 text-lg font-medium mb-4'>Welcome to nerds community!</div>
            <p className='text-gray-300 text-sm'>You've been successfully subscribed to our newsletter.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function start() {
  const container = document.getElementById('root');
  if (!container) return;

  container.innerHTML = '';

  const root = createRoot(container);
  root.render(<SubscribePage />);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}
