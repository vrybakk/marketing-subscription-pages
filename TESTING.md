# Testing Guide for Marketing Subscription System

## Prerequisites

1. **Environment Setup**: Make sure your `.env` file is configured with real API credentials
2. **ClickUp Setup**: Ensure custom fields exist in your Leads list
3. **ActiveCampaign Setup**: Have a test list ID ready

## 1. Start the Development Server

```bash
bun run dev
```

The server will start at `http://localhost:3000`

## 2. Test Root Redirect

- **URL**: `http://localhost:3000/`
- **Expected**: Redirects to `https://domain.com` (301 redirect)
- **Test**: Open in browser, should automatically redirect

## 3. Test Subscribe Page

### Basic Subscribe Test

- **URL**: `http://localhost:3000/subscribe?listId=123`
- **Expected**: Shows subscribe form with email input
- **Test**: Enter email and submit

### Subscribe Test Without ListId (Redirect Case)

- **URL**: `http://localhost:3000/subscribe`
- **Expected**: Redirects to `https://nerd-stud.io`
- **Test**: Should automatically redirect to main domain

### Subscribe with URL Parameters

- **URL**: `http://localhost:3000/subscribe?email=test@example.com&listId=123`
- **Expected**: Form pre-filled with email, listId hidden
- **Test**: Submit form and check ClickUp/ActiveCampaign

### Subscribe API Test (Direct)

```bash
curl -X POST http://localhost:3000/api/subscribe \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "listId": "your_activecampaign_list_id"
  }'
```

**Expected Response**:

```json
{
  "success": true,
  "message": "Successfully subscribed to newsletter"
}
```

## 4. Test Unsubscribe Page

### Basic Unsubscribe Test

- **URL**: `http://localhost:3000/unsubscribe?listId=123`
- **Expected**: Shows unsubscribe form with email input and reason selection
- **Test**: Enter email, select reason, and submit

### Unsubscribe Test Without ListId (Redirect Case)

- **URL**: `http://localhost:3000/unsubscribe`
- **Expected**: Redirects to `https://nerd-stud.io`
- **Test**: Should automatically redirect to main domain

### Unsubscribe with URL Parameters

- **URL**: `http://localhost:3000/unsubscribe?email=test@example.com&listId=123`
- **Expected**: Form pre-filled with email, listId hidden
- **Test**: Select reason and submit

### Unsubscribe API Test (Direct)

```bash
curl -X POST http://localhost:3000/api/unsubscribe \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "listId": "your_activecampaign_list_id",
    "reason": "I no longer wish to receive these emails"
  }'
```

**Expected Response**:

```json
{
  "success": true,
  "message": "Successfully unsubscribed from newsletter"
}
```

## 5. Test Error Scenarios

### Invalid Email Format

```bash
curl -X POST http://localhost:3000/api/subscribe \
  -H "Content-Type: application/json" \
  -d '{
    "email": "invalid-email",
    "listId": "123"
  }'
```

**Expected Response**:

```json
{
  "success": false,
  "message": "Invalid email format"
}
```

### Missing Required Fields

```bash
curl -X POST http://localhost:3000/api/subscribe \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com"
  }'
```

**Expected Response**:

```json
{
  "success": false,
  "message": "Email and listId are required"
}
```

## 6. Verify ClickUp Integration

1. **Check Lead Creation**: Look for new leads in your ClickUp Leads list
2. **Verify Field Updates**: Check that custom fields are updated correctly:
   - Email Subscription: "Subscriber Newsletter" or "Unsubscriber Newsletter"
   - Subscribed at: Current timestamp
   - Unsubscribe at: Current timestamp (for unsubscribe)
   - Unsubscribe Reason: Selected reason (for unsubscribe)

## 7. Verify ActiveCampaign Integration

1. **Check Contact Creation**: Look for new contacts in ActiveCampaign
2. **Verify List Association**: Check that contacts are added/removed from the specified list
3. **Check Contact Status**: Verify subscription status is updated correctly

## 8. Production Testing

### Test URLs for Production

- **Subscribe**: `https://marketing.domain.com/subscribe?email=test@example.com&listId=123`
- **Unsubscribe**: `https://marketing.domain.com/unsubscribe?email=test@example.com&listId=123`

### Test with Real Email Addresses

Use your own email address to test the full flow:

1. Subscribe with your email
2. Check ClickUp for lead creation
3. Check ActiveCampaign for contact creation
4. Unsubscribe with your email
5. Verify updates in both systems

## 9. Debugging Tips

### Check Server Logs

The server will log:

- API requests and responses
- ClickUp field discovery warnings
- ActiveCampaign API calls
- Error details

### Common Issues

1. **Field Not Found**: Check that custom field names match exactly in ClickUp
2. **API Errors**: Verify API tokens and URLs are correct
3. **CORS Issues**: Ensure proper headers are set
4. **Type Errors**: Check that all required fields are provided

### Debug Mode

Add `console.log` statements in the services to see:

- Field discovery results
- API request/response data
- Error details

## 10. Load Testing

### Test Multiple Subscriptions

```bash
# Test multiple emails
for i in {1..5}; do
  curl -X POST http://localhost:3000/api/subscribe \
    -H "Content-Type: application/json" \
    -d "{\"email\": \"test$i@example.com\", \"listId\": \"123\"}"
done
```

### Test Concurrent Requests

Use tools like `ab` (Apache Bench) or `wrk` to test concurrent requests:

```bash
ab -n 100 -c 10 -p subscribe.json -T application/json http://localhost:3000/api/subscribe
```

## 11. Browser Testing

### Test in Different Browsers

- Chrome
- Firefox
- Safari
- Edge

### Test Mobile Responsiveness

- Use browser dev tools to test mobile views
- Test on actual mobile devices

### Test Form Validation

- Try submitting empty forms
- Try invalid email formats
- Try without selecting unsubscribe reason

## 12. Integration Testing

### End-to-End Flow

1. Start with a clean state (no existing lead/contact)
2. Subscribe via web form
3. Verify in ClickUp and ActiveCampaign
4. Unsubscribe via web form
5. Verify updates in both systems
6. Try resubscribing
7. Verify final state

This comprehensive testing approach will ensure your subscription system works correctly in all scenarios!
