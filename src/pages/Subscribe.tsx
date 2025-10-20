import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import EmailInput from '../components/EmailInput';
import { H4, H5, Paragraph, TextXs } from '../components/Typography';
import useApiRequest from '../hooks/useApiRequest';
import useUrlParams from '../hooks/useUrlParams';
import PageLayout from '../layouts/PageLayout';
import type { SubscribeRequest } from '../types';
import './index.css';

function SubscribePage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [hasError, setHasError] = useState(false);

  const { email: urlEmail, listId, isValid } = useUrlParams();
  const { execute: executeApi, isLoading, error } = useApiRequest();

  const handleEmailChange = (newEmail: string) => {
    setEmail(newEmail);
    if (hasError) {
      setHasError(false);
    }
  };

  useEffect(() => {
    if (isValid && urlEmail) {
      setEmail(urlEmail);
    }
  }, [isValid, urlEmail]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setHasError(false);

    if (!email) {
      setHasError(true);
      setMessage('Email is required');
      return;
    }

    const requestData: SubscribeRequest = {
      email,
      listId,
    };

    const data = await executeApi('/api/subscribe', {
      method: 'POST',
      body: JSON.stringify(requestData),
    });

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
  };

  return (
    <PageLayout className='dot-pattern'>
      <div className='mb-8'>
        <H4 className='text-white' delay={200}>
          Subscribe
          <br className='md:hidden' /> to get smarter digital ideas
        </H4>
      </div>

      <div className='md:pl-10 flex flex-col md:flex-row gap-10 items-center'>
        <div className='md:w-3/5'>
          <Paragraph className='text-white mb-7' delay={300}>
            We share what's working in digital today — insights, tools, and real project learnings.
          </Paragraph>
          <Paragraph className='text-white' delay={400}>
            As a subscriber, you'll also get access to limited-time offers, beta launches, and creative collaborations
            from our studio.
          </Paragraph>
        </div>

        <form onSubmit={handleSubmit} className='md:pl-10 py-6 space-y-6 min-w-56 w-full md:w-2/5'>
          <div className='flex flex-col items-start gap-4'>
            <H5 className='text-white text-left' delay={500}>
              Newsletter
            </H5>
            <div className='w-full'>
              <EmailInput
                email={email}
                onChange={handleEmailChange}
                onSubmit={handleSubmit}
                isLoading={isLoading}
                hasError={hasError}
                delay={600}
              />
              <div className='mt-2 h-5'>
                {isSuccess && (
                  <TextXs className='text-white' delay={200} immediate={true}>
                    Welcome to nerds community!
                  </TextXs>
                )}
              </div>
            </div>
          </div>

          {listId && <input type='hidden' name='listId' value={listId} />}
        </form>
      </div>
    </PageLayout>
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
