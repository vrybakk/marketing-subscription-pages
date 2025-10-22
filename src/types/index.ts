// ClickUp API Types
export interface ClickUpLead {
  id: string;
  name: string;
  email: string;
  custom_fields: ClickUpCustomField[];
}

export interface ClickUpCustomField {
  id: string;
  name: string;
  value: string | number | boolean | null;
}

export interface ClickUpTask {
  id: string;
  name: string;
  custom_fields: ClickUpCustomField[];
}

export interface ClickUpCreateTaskRequest {
  name: string;
  custom_fields: ClickUpCustomField[];
}

export interface ClickUpUpdateTaskRequest {
  custom_fields: ClickUpCustomField[];
}

// ActiveCampaign API Types
export interface ActiveCampaignContact {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  lists: ActiveCampaignList[];
}

export interface ActiveCampaignList {
  id: string;
  list: string;
  contact: string;
  status: string;
}

export interface ActiveCampaignContactSyncRequest {
  contact: {
    email: string;
    first_name?: string;
    last_name?: string;
  };
}

export interface ActiveCampaignListAssociationRequest {
  contactList: {
    list: string;
    contact: string;
    status: 1 | 2; // 1 = active, 2 = unsubscribed
  };
}

// API Request/Response Types
export interface SubscribeRequest {
  email: string;
  listId: string;
}

export interface UnsubscribeRequest {
  email: string;
  listId: string;
  reason: UnsubscribeReason;
}

export type UnsubscribeReason =
  | 'I no longer wish to receive these emails'
  | 'I get too many emails'
  | "The content isn't relevant to me"
  | "I didn't sign up for these emails"
  | 'I prefer to follow on social media';

export interface ApiResponse {
  success: boolean;
  message: string;
  data?: any;
}

// ClickUp Field Names (these will need to be mapped to actual field IDs)
export const CLICKUP_FIELD_NAMES = {
  EMAIL_SUBSCRIPTION: 'Email Subscription',
  UNSUBSCRIBE_AT: 'Unsubscribed at',
  UNSUBSCRIBE_REASON: 'Unsubscribe Reason',
  SUBSCRIBED_AT: 'Subscribed at',
} as const;

export const CLICKUP_SUBSCRIPTION_VALUES = {
  SUBSCRIBER: '4bd392c2-cece-4e61-93d2-e32e5b0e59cd', // Subscriber Newsletter
  UNSUBSCRIBER: '6fe39cef-89ae-4735-a2de-798c43dddda0', // Unsubscriber Newsletter
  SUBSCRIBER_SALES: '0490c19d-b350-4ecb-94e7-029208fef725', // Subscriber Sales Sequence
  UNSUBSCRIBER_SALES: 'a2a199c2-c628-4dff-9272-71a835b2b610', // Unsubscriber Sales Sequence
} as const;

export const CLICKUP_UNSUBSCRIBE_REASONS = {
  'I no longer wish to receive these emails': '1293dd83-8fda-4baa-8058-961018edc97a',
  'I get too many emails': '8e83e27a-fcd9-4b77-9462-21707f9b7d05',
  "The content isn't relevant to me": '5b44c38c-8d0b-420b-a036-3690712c3bf5',
  "I didn't sign up for these emails": '55202e9f-22b9-40f7-86ba-fed1e961b1eb',
  'I prefer to follow on social media': '87edba5b-384f-423f-9b54-d38a57528a1b',
} as const;
