import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import EmailInput from '../components/EmailInput';
import { H4, H5, H6, Paragraph, TextSm } from '../components/Typography';
import useApiRequest from '../hooks/useApiRequest';
import useUrlParams from '../hooks/useUrlParams';
import PageLayout from '../layouts/PageLayout';
import type { SubscribeRequest } from '../types';
import './index.css';

function SubscribePage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const { email: urlEmail, listId, isValid } = useUrlParams();
  const { execute: executeApi, isLoading, error } = useApiRequest();

  useEffect(() => {
    if (isValid && urlEmail) {
      setEmail(urlEmail);
    }
  }, [isValid, urlEmail]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    if (!email) {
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
          Subscribe to get smarter digital ideas.
        </H4>
      </div>

      <div className='md:pl-10 flex flex-col md:flex-row gap-10 items-center'>
        <div className='w-3/5'>
          <Paragraph className='text-white mb-7' delay={300}>
            We share what's working in digital today — insights, tools, and real project learnings.
          </Paragraph>
          <Paragraph className='text-white' delay={400}>
            As a subscriber, you'll also get access to limited-time offers, beta launches, and creative collaborations
            from our studio.
          </Paragraph>
        </div>

        {!isSuccess ? (
          <form onSubmit={handleSubmit} className='pl-10 py-6 space-y-6 min-w-56 w-2/5'>
            <div className='flex flex-col items-start gap-4'>
              <H5 className='text-white text-left' delay={500}>
                Newsletter
              </H5>
              <EmailInput email={email} onChange={setEmail} onSubmit={handleSubmit} isLoading={isLoading} delay={600} />
            </div>

            {listId && <input type='hidden' name='listId' value={listId} />}
          </form>
        ) : (
          <div className='text-left'>
            <H6 className='text-white mb-2' delay={200} immediate={true}>
              Welcome to nerds community!
            </H6>
            <TextSm className='text-white mb-2' delay={300} immediate={true}>
              You've been successfully subscribed to our newsletter.
            </TextSm>
          </div>
        )}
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
