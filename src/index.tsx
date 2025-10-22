import { serve } from 'bun';
import resubscribePage from './resubscribe.html';
import { activeCampaignService } from './services/activecampaign';
import {
  createClickUpService,
  getAllClickUpData,
  getAllClickUpFields,
  getListFieldsAndOptions,
} from './services/clickup';
import subscribePage from './subscribe.html';
import type { ApiResponse, SubscribeRequest, UnsubscribeReason, UnsubscribeRequest } from './types';
import unsubscribePage from './unsubscribe.html';
import { handleMultipleServices } from './utils/service-handler';

const CLICKUP_LEADS_LIST_ID = process.env.CLICKUP_LEADS_LIST_ID;
const MAIN_DOMAIN_URL = process.env.MAIN_DOMAIN_URL;

if (!CLICKUP_LEADS_LIST_ID) {
  throw new Error('CLICKUP_LEADS_LIST_ID environment variable is required');
}

if (!MAIN_DOMAIN_URL) {
  throw new Error('MAIN_DOMAIN_URL environment variable is required');
}

const clickUpService = createClickUpService(CLICKUP_LEADS_LIST_ID);

const server = serve({
  port: parseInt(process.env.PORT || '3000'),
  routes: {
    // Root redirect to main domain
    '/': {
      GET: () => {
        return Response.redirect(MAIN_DOMAIN_URL, 301);
      },
    },

    // Marketing pages
    '/subscribe': subscribePage,
    '/unsubscribe': unsubscribePage,
    '/resubscribe': resubscribePage,

    // API routes
    '/api/subscribe': {
      async POST(req) {
        try {
          const body: SubscribeRequest = await req.json();
          const { email, listId } = body;

          if (!email || !listId) {
            return Response.json(
              {
                success: false,
                message: 'Email and listId are required',
              } as ApiResponse,
              { status: 400 }
            );
          }

          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(email)) {
            return Response.json(
              {
                success: false,
                message: 'Invalid email format',
              } as ApiResponse,
              { status: 400 }
            );
          }

          const result = await handleMultipleServices(
            [clickUpService.subscribeLead(email, listId), activeCampaignService.subscribeContact(email, listId)],
            'Successfully subscribed to newsletter'
          );

          return Response.json(result as ApiResponse);
        } catch (error) {
          console.error('Subscribe error:', error);
          return Response.json(
            {
              success: false,
              message: 'Failed to subscribe. Please try again.',
            } as ApiResponse,
            { status: 500 }
          );
        }
      },
    },

    '/api/unsubscribe': {
      async POST(req) {
        try {
          const body: UnsubscribeRequest = await req.json();
          const { email, listId, reason } = body;

          if (!email || !listId || !reason) {
            return Response.json(
              {
                success: false,
                message: 'Email, listId, and reason are required',
              } as ApiResponse,
              { status: 400 }
            );
          }

          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(email)) {
            return Response.json(
              {
                success: false,
                message: 'Invalid email format',
              } as ApiResponse,
              { status: 400 }
            );
          }

          const result = await handleMultipleServices(
            [
              clickUpService.unsubscribeLead(email, reason, listId),
              activeCampaignService.unsubscribeContact(email, listId),
            ],
            'Successfully unsubscribed from newsletter'
          );

          return Response.json(result as ApiResponse);
        } catch (error) {
          console.error('Unsubscribe error:', error);
          return Response.json(
            {
              success: false,
              message: 'Failed to unsubscribe. Please try again.',
            } as ApiResponse,
            { status: 500 }
          );
        }
      },
    },

    '/api/update-reason': {
      async POST(req) {
        try {
          const body: { email: string; reason: string } = await req.json();
          const { email, reason } = body;

          if (!email || !reason) {
            return Response.json(
              {
                success: false,
                message: 'Email and reason are required',
              } as ApiResponse,
              { status: 400 }
            );
          }

          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(email)) {
            return Response.json(
              {
                success: false,
                message: 'Invalid email format',
              } as ApiResponse,
              { status: 400 }
            );
          }

          // !Important: Only update the reason in ClickUp, don't re-process ActiveCampaign
          await clickUpService.unsubscribeLead(email, reason as UnsubscribeReason);

          return Response.json({
            success: true,
            message: 'Feedback submitted successfully',
          } as ApiResponse);
        } catch (error) {
          console.error('Update reason error:', error);
          return Response.json(
            {
              success: false,
              message: 'Failed to submit feedback. Please try again.',
            } as ApiResponse,
            { status: 500 }
          );
        }
      },
    },

    '/api/clickup/lists': {
      async GET() {
        try {
          const data = await getAllClickUpData();
          return Response.json({
            success: true,
            data,
          });
        } catch (error) {
          console.error('Error fetching ClickUp lists:', error);
          return Response.json(
            {
              success: false,
              message: 'Failed to fetch ClickUp lists',
              error: error instanceof Error ? error.message : 'Unknown error',
            },
            { status: 500 }
          );
        }
      },
    },

    '/api/clickup/fields': {
      async GET() {
        try {
          const data = await getAllClickUpFields();
          return Response.json({
            success: true,
            data,
          });
        } catch (error) {
          console.error('Error fetching ClickUp fields:', error);
          return Response.json(
            {
              success: false,
              message: 'Failed to fetch ClickUp fields',
              error: error instanceof Error ? error.message : 'Unknown error',
            },
            { status: 500 }
          );
        }
      },
    },

    '/api/clickup/current-list-fields': {
      async GET() {
        try {
          if (!CLICKUP_LEADS_LIST_ID) {
            return Response.json(
              {
                success: false,
                message: 'CLICKUP_LEADS_LIST_ID environment variable is required',
              },
              { status: 400 }
            );
          }

          const data = await getListFieldsAndOptions(CLICKUP_LEADS_LIST_ID);
          return Response.json({
            success: true,
            data,
          });
        } catch (error) {
          console.error('Error fetching current list fields:', error);
          return Response.json(
            {
              success: false,
              message: 'Failed to fetch current list fields',
              error: error instanceof Error ? error.message : 'Unknown error',
            },
            { status: 500 }
          );
        }
      },
    },

    // Redirect all other routes to main domain
    '/*': {
      GET: () => {
        return Response.redirect(MAIN_DOMAIN_URL, 301);
      },
    },
  },

  development: process.env.NODE_ENV !== 'production' && {
    hmr: true,
    console: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);
