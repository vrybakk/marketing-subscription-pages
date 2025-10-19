# Marketing Subscription Management System

A secure, production-ready subscription management system built with Bun, React, and Tailwind CSS. Provides subscription and unsubscribe pages with ClickUp and ActiveCampaign integrations.

## Features

- **Subscribe Page** (`/subscribe`) - Clean email subscription form
- **Unsubscribe Page** (`/unsubscribe`) - Unsubscribe form with reason selection
- **Resubscribe Page** (`/resubscribe`) - Feedback collection for unsubscribed users
- **ClickUp Integration** - Automatic lead management in ClickUp
- **ActiveCampaign Integration** - Email list management
- **Security First** - All sensitive data via environment variables

## Quick Start

1. **Clone and Install**

   ```bash
   git clone https://github.com/vrybakk/marketing-subscription-pages.git
   cd marketing-subscription-pages
   bun install
   ```

2. **Configure Environment**

   ```bash
   cp .env.example .env
   # Edit .env with your API credentials
   ```

3. **Run Development Server**

   ```bash
   bun dev
   ```

4. **Build for Production**
   ```bash
   bun run build
   bun start
   ```

## Configuration

See [SETUP.md](./SETUP.md) for detailed configuration instructions including:

- ClickUp API setup and custom field configuration
- ActiveCampaign API setup and list management
- Environment variable configuration

## Security

This project follows security best practices:

- ✅ **No hardcoded secrets** - All API keys and tokens via environment variables
- ✅ **Input validation** - Email format validation and required field checks
- ✅ **Server-side API calls** - No client-side exposure of sensitive data
- ✅ **Environment isolation** - Separate configs for dev/prod environments

**Important**: Never commit your `.env` file. Use `.env.example` as a template.

## API Endpoints

- `POST /api/subscribe` - Subscribe email to newsletter
- `POST /api/unsubscribe` - Unsubscribe with reason
- `POST /api/update-reason` - Update unsubscribe reason

## Tech Stack

- **Runtime**: [Bun](https://bun.sh) - Fast JavaScript runtime
- **Frontend**: React 19 + Tailwind CSS
- **Backend**: Bun.serve() with route-based architecture
- **Integrations**: ClickUp API + ActiveCampaign API

## License

Private - See package.json for details.
