import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import AnimatedButton from '../components/AnimatedButton';
import RadioGroup from '../components/RadioGroup';
import { H4, H6, Paragraph } from '../components/Typography';
import useApiRequest from '../hooks/useApiRequest';
import useUrlParams from '../hooks/useUrlParams';
import ContactFooter from '../layouts/ContactFooter';
import PageLayout from '../layouts/PageLayout';
import type { UnsubscribeReason, UnsubscribeRequest } from '../types';
import './index.css';

const UNSUBSCRIBE_REASONS: UnsubscribeReason[] = [
  'I no longer wish to receive these emails',
  'I get too many emails',
  "The content isn't relevant to me",
  "I didn't sign up for these emails",
  'I prefer to follow on social media',
];

function UnsubscribePage() {
  const [reason, setReason] = useState<UnsubscribeReason | ''>('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const { email, listId, isValid } = useUrlParams();
  const { execute: executeUnsubscribe, isLoading: isUnsubscribing } = useApiRequest();
  const { execute: executeFeedback, isLoading: isSubmittingFeedback } = useApiRequest();

  useEffect(() => {
    if (isValid && email && listId) {
      handleInitialUnsubscribe(email, listId);
    }
  }, [isValid, email, listId]);

  const handleInitialUnsubscribe = async (emailParam: string, listIdParam: string) => {
    if (!emailParam || !listIdParam) {
      console.error('Missing email or listId:', { emailParam, listIdParam });
      return;
    }

    const requestData: UnsubscribeRequest = {
      email: emailParam,
      listId: listIdParam,
      reason: 'I no longer wish to receive these emails',
    };

    const data = await executeUnsubscribe('/api/unsubscribe', {
      method: 'POST',
      body: JSON.stringify(requestData),
    });

    if (!data.success) {
      console.error('Unsubscribe failed:', data.message);
    }
  };

  const handleFeedbackSubmit = async (unsubscribeReason: UnsubscribeReason) => {
    if (!email || !unsubscribeReason) return;

    const requestData = {
      email,
      reason: unsubscribeReason,
    };

    const data = await executeFeedback('/api/update-reason', {
      method: 'POST',
      body: JSON.stringify(requestData),
    });

    if (data.success) {
      setFeedbackSubmitted(true);
    } else {
      console.error('Feedback submission failed:', data.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) return;
    await handleFeedbackSubmit(reason as UnsubscribeReason);
  };

  return (
    <PageLayout>
      <div className='mb-8'>
        <H4 className='text-white' delay={200}>
          We're sorry to see you go 👋🏼
        </H4>
      </div>

      <div className='md:pl-10 space-y-6'>
        <Paragraph className='text-white mb-2' delay={300}>
          You've been <strong className='font-bold'>unsubscribed</strong> from our emails.
        </Paragraph>
        <Paragraph className='text-white mb-2' delay={400}>
          We'll stop sending you updates, news, and insights from Nerd Studio.
        </Paragraph>
        <Paragraph className='my-7 text-white' delay={500}>
          If this was a mistake, you can resubscribe{' '}
          <a href={`/resubscribe?email=${email}&listId=${listId}`} className='font-medium underline text-primary'>
            here
          </a>
          .
        </Paragraph>
        <Paragraph className='text-white mt-2' delay={600}>
          We only send occasional emails about design, development, and digital trends — no spam, ever.
        </Paragraph>

        <hr className='my-5 border-white/30' />

        {feedbackSubmitted ? (
          <div className='text-center'>
            <H6 className='text-white' delay={200} immediate={true}>
              Thank you for your feedback!
            </H6>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className='flex items-center gap-5 md:gap-20 flex-col md:flex-row'>
              <div>
                <Paragraph className='text-white mb-4 text-left' delay={700}>
                  Could you tell us why you're unsubscribing?
                </Paragraph>
                <RadioGroup
                  options={UNSUBSCRIBE_REASONS}
                  value={reason}
                  onChange={(value) => setReason(value as UnsubscribeReason)}
                  name='reason'
                  delay={750}
                />
              </div>

              <div className='flex-shrink-0'>
                {isSubmittingFeedback ? (
                  <div className='text-center'>
                    <H6 className='text-white' delay={200} immediate={true}>
                      Submitting your feedback...
                    </H6>
                  </div>
                ) : (
                  <AnimatedButton
                    type='submit'
                    label='SUBMIT - FEEDBACK - '
                    disabled={isSubmittingFeedback || !reason}
                    isLoading={isSubmittingFeedback}
                    delay={800}
                  />
                )}
              </div>
            </div>

            {listId && <input type='hidden' name='listId' value={listId} />}
          </form>
        )}
      </div>

      <ContactFooter />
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
  root.render(<UnsubscribePage />);
}

if (!root) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
}
