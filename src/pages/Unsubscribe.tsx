import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import AnimatedButton from '../components/AnimatedButton.js';
import { CloseIcon } from '../components/Icons.js';
import { H4, H6, Paragraph, TextSm } from '../components/Typography.js';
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
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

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
      handleInitialUnsubscribe(emailParam, listIdParam);
    } else {
      console.error('Missing required parameters:', { emailParam, listIdParam });
    }
  }, []);

  const handleInitialUnsubscribe = async (emailParam: string, listIdParam: string) => {
    if (!emailParam || !listIdParam) {
      console.error('Missing email or listId:', { emailParam, listIdParam });
      return;
    }

    setIsLoading(true);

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

      if (!data.success) {
        console.error('Unsubscribe failed:', data.message);
      }
    } catch (error) {
      console.error('Unsubscribe error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFeedbackSubmit = async (unsubscribeReason: UnsubscribeReason) => {
    if (!email || !unsubscribeReason) return;

    setIsLoading(true);

    try {
      const requestData = {
        email,
        reason: unsubscribeReason,
      };

      const response = await fetch('/api/update-reason', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const data: ApiResponse = await response.json();

      if (data.success) {
        setFeedbackSubmitted(true);
      } else {
        console.error('Feedback submission failed:', data.message);
      }
    } catch (error) {
      console.error('Feedback submission error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) return;
    await handleFeedbackSubmit(reason as UnsubscribeReason);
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
          <H4 className='text-white'>We're sorry to see you go 👋🏼</H4>
        </div>

        <div className='md:pl-10 space-y-6'>
          <Paragraph className='text-white mb-2'>
            You've been <strong className='font-bold'>unsubscribed</strong> from our emails.
          </Paragraph>
          <Paragraph className='text-white mb-2'>
            We'll stop sending you updates, news, and insights from Nerd Studio.
          </Paragraph>
          <Paragraph className='my-7 text-white'>
            If this was a mistake, you can resubscribe{' '}
            <a
              href={`/resubscribe?email=${email}&listId=${listId}`}
              className='font-medium underline'
              style={{ color: 'var(--color-primary)' }}
            >
              here
            </a>
            .
          </Paragraph>
          <Paragraph className='text-white mt-2'>
            We only send occasional emails about design, development, and digital trends — no spam, ever.
          </Paragraph>

          <hr className='my-5 border-white/30' />

          {feedbackSubmitted ? (
            <div className='text-center'>
              <H6 className='text-white'>Thank you for your feedback!</H6>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className='flex items-center gap-5 md:gap-20 flex-col md:flex-row'>
                <div>
                  <Paragraph className='text-white mb-4 text-left'>
                    Could you tell us why you're unsubscribing?
                  </Paragraph>
                  <div className='space-y-2 w-fit'>
                    {UNSUBSCRIBE_REASONS.map((reasonOption, index) => (
                      <label key={index} className='group flex items-center space-x-6 cursor-pointer py-1'>
                        <div className='w-5 min-w-5 h-5 min-h-5 border border-white/30 rounded flex items-center justify-center group-hover:border-[var(--color-primary)]'>
                          {reason === reasonOption && <span>✅</span>}
                        </div>
                        <H6 className='text-white text-left'>{reasonOption}</H6>
                        <input
                          type='radio'
                          name='reason'
                          value={reasonOption}
                          checked={reason === reasonOption}
                          onChange={(e) => setReason(e.target.value as UnsubscribeReason)}
                          className='hidden'
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div className='flex-shrink-0'>
                  {isLoading ? (
                    <div className='text-center'>
                      <H6 className='text-white'>Submitting your feedback...</H6>
                    </div>
                  ) : (
                    <AnimatedButton
                      type='submit'
                      label='SUBMIT - FEEDBACK - '
                      disabled={isLoading || !reason}
                      isLoading={isLoading}
                    />
                  )}
                </div>
              </div>

              {listId && <input type='hidden' name='listId' value={listId} />}
            </form>
          )}
        </div>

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

if (!root) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
}
