import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { ApiResponse, UnsubscribeReason, UnsubscribeRequest } from '../types/index.js';
import './index.css';

const UNSUBSCRIBE_REASONS: UnsubscribeReason[] = [
  'I no longer wish to receive these emails',
  'I get too many emails',
  "The content isn't relevant to me",
  "I didn't sign up for these emails",
  'I prefer to follow on social media',
];

function UnsubscribePage() {
  const [email, setEmail] = useState('');
  const [listId, setListId] = useState('');
  const [reason, setReason] = useState<UnsubscribeReason | ''>('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [isUnsubscribed, setIsUnsubscribed] = useState(false);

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

    // Auto-unsubscribe immediately when page loads (without reason)
    if (emailParam && listIdParam) {
      handleInitialUnsubscribeWithParams(emailParam, listIdParam);
    } else {
      console.error('Missing required parameters:', { emailParam, listIdParam });
    }
  }, []);

  const handleInitialUnsubscribeWithParams = async (emailParam: string, listIdParam: string) => {
    if (!emailParam || !listIdParam) {
      console.error('Missing email or listId:', { emailParam, listIdParam });
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      const requestData: UnsubscribeRequest = {
        email: emailParam,
        listId: listIdParam,
        reason: 'I no longer wish to receive these emails',
      };

      const response = await fetch('/api/unsubscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const data: ApiResponse = await response.json();

      if (data.success) {
        setIsUnsubscribed(true);
        setMessage('You have been unsubscribed from our newsletter.');
      } else {
        setIsSuccess(false);
        setMessage(data.message);
      }
    } catch (error) {
      setIsSuccess(false);
      setMessage('An error occurred. Please try again.');
      console.error('Unsubscribe error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInitialUnsubscribe = async () => {
    if (!email || !listId) {
      console.error('Missing email or listId:', { email, listId });
      return;
    }

    await handleInitialUnsubscribeWithParams(email, listId);
  };

  const handleReasonSubmit = async (unsubscribeReason: UnsubscribeReason) => {
    if (!email || !listId || !unsubscribeReason) return;

    setIsLoading(true);
    setMessage('');

    try {
      const requestData: UnsubscribeRequest = {
        email,
        listId,
        reason: unsubscribeReason,
      };

      const response = await fetch('/api/unsubscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const data: ApiResponse = await response.json();

      if (data.success) {
        setIsSuccess(true);
        setMessage('Thank you for your feedback!');
        setFeedbackSubmitted(true);
      } else {
        setIsSuccess(false);
        setMessage(data.message);
      }
    } catch (error) {
      setIsSuccess(false);
      setMessage('An error occurred. Please try again.');
      console.error('Unsubscribe error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) return;
    await handleReasonSubmit(reason as UnsubscribeReason);
  };

  return (
    <div className='min-h-screen bg-gray-900 flex items-center justify-center px-4'>
      <div className='max-w-2xl w-full bg-gray-800 rounded-lg shadow-xl p-8'>
        <div className='text-center mb-8'>
          <h1 className='text-3xl font-bold text-white mb-2'>We're sorry to see you go</h1>
          <span className='text-2xl'>👋</span>
        </div>

        {isLoading ? (
          <div className='text-center'>
            <div className='text-white text-lg'>Processing your request...</div>
          </div>
        ) : !isUnsubscribed ? (
          <div className='text-center'>
            <div className='text-white text-lg'>Loading...</div>
          </div>
        ) : !isSuccess ? (
          <div className='space-y-6'>
            <div className='bg-orange-100 border border-orange-300 rounded-lg p-4 mb-6'>
              <p className='text-orange-800 text-sm mb-2'>
                <strong>You've been unsubscribed</strong> from our emails.
              </p>
              <p className='text-orange-800 text-sm mb-2'>
                We'll stop sending you updates, news, and insights from Nerd Studio.
              </p>
              <p className='text-orange-800 text-sm'>
                If this was a mistake, you can resubscribe{' '}
                <a
                  href={`/resubscribe?email=${email}&listId=${listId}`}
                  className='text-pink-600 font-medium underline'
                >
                  here
                </a>
                .
              </p>
              <p className='text-orange-800 text-sm mt-2'>
                We only send occasional emails about design, development, and digital trends — no spam, ever.
              </p>
            </div>

            <form onSubmit={handleSubmit} className='space-y-6'>
              <div>
                <label htmlFor='email' className='block text-sm font-medium text-gray-300 mb-2'>
                  Email Address
                </label>
                <input
                  type='email'
                  id='email'
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder='your@email.com'
                  required
                  className='w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:border-white focus:outline-none'
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-300 mb-3'>
                  Could you tell us why you're unsubscribing?
                </label>
                <div className='space-y-2'>
                  {UNSUBSCRIBE_REASONS.map((reasonOption, index) => (
                    <label key={index} className='flex items-center space-x-3 cursor-pointer'>
                      <input
                        type='radio'
                        name='reason'
                        value={reasonOption}
                        checked={reason === reasonOption}
                        onChange={(e) => setReason(e.target.value as UnsubscribeReason)}
                        className='w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 focus:ring-blue-500'
                      />
                      <span className='text-gray-300 text-sm'>{reasonOption}</span>
                    </label>
                  ))}
                </div>
              </div>

              {listId && <input type='hidden' name='listId' value={listId} />}

              <div className='flex justify-center'>
                <button
                  type='submit'
                  disabled={isLoading || !reason}
                  className='bg-blue-600 text-white px-8 py-3 rounded-full font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2'
                >
                  <span>SUBMIT FEEDBACK</span>
                  <span>↗</span>
                </button>
              </div>

              {message && (
                <div className={`text-sm text-center ${isSuccess ? 'text-green-400' : 'text-red-400'}`}>{message}</div>
              )}
            </form>
          </div>
        ) : (
          <div className='text-center space-y-6'>
            <div className='bg-orange-100 border border-orange-300 rounded-lg p-4 mb-6'>
              <p className='text-orange-800 text-sm mb-2'>
                <strong>You've been unsubscribed</strong> from our emails.
              </p>
              <p className='text-orange-800 text-sm mb-2'>
                We'll stop sending you updates, news, and insights from Nerd Studio.
              </p>
              <p className='text-orange-800 text-sm'>
                If this was a mistake, you can resubscribe <span className='text-pink-600 font-medium'>here</span>.
              </p>
              <p className='text-orange-800 text-sm mt-2'>
                We only send occasional emails about design, development, and digital trends — no spam, ever.
              </p>
            </div>

            {feedbackSubmitted && (
              <div className='text-center'>
                <div className='text-green-400 text-lg font-medium mb-4'>Thank you for submitting your feedback!</div>
              </div>
            )}

            <div className='text-right text-sm text-gray-400'>
              <p>Need help or have questions?</p>
              <p className='flex items-center justify-end space-x-1'>
                <span>✉️</span>
                <span>vamos@nerd-stud.io</span>
              </p>
            </div>
          </div>
        )}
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
  root.render(<UnsubscribePage />);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}
