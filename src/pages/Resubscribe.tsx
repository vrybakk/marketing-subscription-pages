import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { ApiResponse } from '../types/index.js';
import './index.css';

function ResubscribePage() {
  const [email, setEmail] = useState('');
  const [listId, setListId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    // Get URL parameters
    let search = window.location.search;

    // Fix malformed URLs like ?listId=4?email=test@test.com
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

    // Auto-resubscribe immediately when page loads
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
    <div className='min-h-screen bg-gray-900 flex items-center justify-center px-4'>
      <div className='max-w-2xl w-full bg-gray-800 rounded-lg shadow-xl p-8'>
        <div className='text-center mb-8'>
          <h1 className='text-3xl font-bold text-white mb-2'>Welcome back!</h1>
          <span className='text-2xl'>🎉</span>
        </div>

        {isLoading ? (
          <div className='text-center'>
            <div className='text-white text-lg'>Resubscribing you...</div>
          </div>
        ) : isSuccess ? (
          <div className='text-center space-y-6'>
            <div className='bg-green-100 border border-green-300 rounded-lg p-4 mb-6'>
              <p className='text-green-800 text-sm mb-2'>
                <strong>You're back on our list!</strong>
              </p>
              <p className='text-green-800 text-sm mb-2'>
                You'll receive updates, news, and insights from Nerd Studio.
              </p>
              <p className='text-green-800 text-sm'>
                We only send occasional emails about design, development, and digital trends — no spam, ever.
              </p>
            </div>

            <div className='text-center'>
              <div className='text-green-400 text-lg font-medium mb-4'>Thank you for resubscribing!</div>
              <p className='text-gray-300 text-sm mb-4'>You can expect to receive our next newsletter soon.</p>
            </div>

            <div className='text-right text-sm text-gray-400'>
              <p>Need help or have questions?</p>
              <p className='flex items-center justify-end space-x-1'>
                <span>✉️</span>
                <span>vamos@nerd-stud.io</span>
              </p>
            </div>
          </div>
        ) : (
          <div className='text-center space-y-6'>
            <div className='bg-red-100 border border-red-300 rounded-lg p-4 mb-6'>
              <p className='text-red-800 text-sm mb-2'>
                <strong>Something went wrong</strong>
              </p>
              <p className='text-red-800 text-sm'>We couldn't resubscribe you at this time. Please try again later.</p>
            </div>

            <div className='text-center'>
              <div className='text-red-400 text-lg font-medium mb-4'>{message}</div>
              <button
                onClick={handleResubscribe}
                className='bg-blue-600 text-white px-8 py-3 rounded-full font-medium hover:bg-blue-700 transition-colors'
              >
                Try Again
              </button>
            </div>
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
  root.render(<ResubscribePage />);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}
