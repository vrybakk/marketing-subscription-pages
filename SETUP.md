# Marketing Subscription Management System

This project provides subscription management pages for marketing.domain.com with ClickUp and ActiveCampaign integrations.

## Features

- **Subscribe Page** (`/subscribe`) - Simple email subscription form
- **Unsubscribe Page** (`/unsubscribe`) - Unsubscribe form with reason selection
- **ClickUp Integration** - Updates lead records in Sales space → Leads list
- **ActiveCampaign Integration** - Manages contact list subscriptions

## Environment Setup

Create a `.env` file in the project root with the following variables:

```env
# ClickUp API Configuration
CLICKUP_PERSONAL_API_TOKEN=your_clickup_token_here
CLICKUP_LEADS_LIST_ID=your_leads_list_id

# ActiveCampaign API Configuration
ACTIVECAMPAIGN_API_URL=https://youraccountname.api-us1.com
ACTIVECAMPAIGN_API_KEY=your_activecampaign_key_here

# Server Configuration
PORT=3000
NODE_ENV=development

# Main Domain URL (for redirects)
MAIN_DOMAIN_URL=https://yourdomain.com
```

## ClickUp Setup

1. Get your Personal API Token from ClickUp Settings → Apps → API
2. Extract your Team ID and List ID from your ClickUp URL:
   - URL: `https://app.clickup.com/YOUR_TEAM_ID/v/l/YOUR_LIST_ID`
   - Team ID: `YOUR_TEAM_ID` (first number after `/app.clickup.com/`)
   - List ID: `YOUR_LIST_ID` (value after `/v/l/`)
3. Create the following custom fields in your Leads list:

   - **Email** (text field) - for storing email addresses
   - **Email Subscription** (dropdown) - with options: "Subscriber Newsletter", "Unsubscriber Newsletter"
   - **Unsubscribe at** (date field) - for unsubscribe timestamp
   - **Unsubscribe Reason** (dropdown) - with the 5 predefined reasons
   - **Subscribed at** (date field) - for subscribe timestamp

The system will automatically discover field IDs at runtime, so no manual configuration needed!

## ActiveCampaign Setup

1. **Get API Credentials**:

   - Go to ActiveCampaign Settings → Developer
   - Copy your API URL and API Key

2. **Get List ID**:

   - Go to ActiveCampaign → Contacts → Lists
   - Click on the list you want to use for subscriptions
   - The List ID is in the URL: `https://youraccountname.activehosted.com/contacts/list/123` → List ID is `123`
   - Or go to Settings → Developer → API and use the Lists endpoint to find it

3. **Test List ID**:
   ```bash
   curl -H "Api-Token: YOUR_API_KEY" "https://youraccountname.api-us1.com/api/3/lists"
   ```

## Usage

### Subscribe Page

- URL: `https://marketing.domain.com/subscribe?email=user@example.com&listId=123`
- Pre-fills email from URL parameter
- Updates ClickUp lead with "Subscriber Newsletter" status
- Adds contact to ActiveCampaign list

### Unsubscribe Page

- URL: `https://marketing.domain.com/unsubscribe?email=user@example.com&listId=123`
- Pre-fills email from URL parameter
- Collects unsubscribe reason
- Updates ClickUp lead with "Unsubscriber Newsletter" status and reason
- Removes contact from ActiveCampaign list

## Development

```bash
# Install dependencies
bun install

# Start development server
bun run dev

# Build for production
bun run build

# Start production server
bun run start
```

## API Endpoints

- `POST /api/subscribe` - Subscribe email to newsletter
- `POST /api/unsubscribe` - Unsubscribe email from newsletter

## Custom Field Mapping

The ClickUp integration expects these custom field names in your Leads list:

- `email subscription` (dropdown: "Subscriber Newsletter", "Unsubscriber Newsletter")
- `unsubscribe at timestamp` (date field)
- `unsubscribe reason` (dropdown with 5 predefined options)
- `subscribed at` (date field)

## Unsubscribe Reasons

1. "I no longer wish to receive these emails"
2. "I get too many emails"
3. "The content isn't relevant to me"
4. "I didn't sign up for these emails"
5. "I prefer to follow on social media"
