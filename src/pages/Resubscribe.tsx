import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import AnimatedButton from '../components/AnimatedButton';
import { H4, H5, H6, Paragraph } from '../components/Typography';
import useApiRequest from '../hooks/useApiRequest';
import useUrlParams from '../hooks/useUrlParams';
import ContactFooter from '../layouts/ContactFooter';
import PageLayout from '../layouts/PageLayout';
import './index.css';

function ResubscribePage() {
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const { email, listId, isValid } = useUrlParams();
  const { execute: executeApi, isLoading, error } = useApiRequest();

  useEffect(() => {
    if (isValid && email && listId) {
      handleResubscribeWithParams(email, listId);
    }
  }, [isValid, email, listId]);

  const handleResubscribeWithParams = async (emailParam: string, listIdParam: string) => {
    if (!emailParam || !listIdParam) {
      console.error('Missing email or listId:', { emailParam, listIdParam });
      return;
    }

    setMessage('');

    const requestData = {
      email: emailParam,
      listId: listIdParam,
    };

    const data = await executeApi('/api/subscribe', {
      method: 'POST',
      body: JSON.stringify(requestData),
    });

    if (data.success) {
      setIsSuccess(true);
      setMessage('You have been successfully resubscribed to our newsletter!');

      setTimeout(() => {
        window.location.href = 'https://nerd-stud.io';
      }, 8000);
    } else {
      setIsSuccess(false);
      setMessage(data.message || 'An error occurred. Please try again.');
    }
  };

  const handleResubscribe = async () => {
    if (!email || !listId) return;
    await handleResubscribeWithParams(email, listId);
  };

  return (
    <PageLayout>
      <div className='mb-8'>
        <H4 className='text-white' delay={200}>
          Welcome back! 🎉
        </H4>
      </div>

      <div className='md:pl-10 space-y-6'>
        {isLoading ? (
          <div className='text-center'>
            <H6 className='text-white' delay={300}>
              Resubscribing you...
            </H6>
          </div>
        ) : isSuccess ? (
          <div className='bg-green-900/20 border border-green-500/30 rounded-lg p-4 mb-6'>
            <H5 className='text-white mb-4' delay={300} immediate={true}>
              Thank you for resubscribing!
            </H5>
            <Paragraph className='text-white text-sm mb-2' delay={400} immediate={true}>
              You can expect to receive our next newsletter soon.
            </Paragraph>
            <Paragraph className='text-white text-sm' delay={500} immediate={true}>
              Redirecting you to our website in a few seconds...
            </Paragraph>
          </div>
        ) : (
          <div className='space-y-6'>
            <div className='bg-red-900/20 border border-red-500/30 rounded-lg p-4 mb-6'>
              <Paragraph className='text-white text-sm mb-2' delay={300}>
                <strong>Something went wrong</strong>
              </Paragraph>
              <Paragraph className='text-white text-sm' delay={400}>
                We couldn't resubscribe you at this time. Please try again later.
              </Paragraph>
            </div>

            <div className='text-center'>
              <H6 className='text-white mb-4' delay={500}>
                {message || error}
              </H6>
              <AnimatedButton
                onClick={handleResubscribe}
                label='TRY - AGAIN - '
                disabled={isLoading}
                isLoading={isLoading}
                delay={600}
              />
            </div>
          </div>
        )}

        <ContactFooter />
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
  root.render(<ResubscribePage />);
}

if (!root) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
}
