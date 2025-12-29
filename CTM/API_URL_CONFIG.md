# API URL Configuration

## Backend URLs

Your backend runs on:
- **HTTPS:** `https://localhost:7008` (Primary)
- **HTTP:** `http://localhost:5081` (Secondary)

## Frontend Configuration

All frontend services are configured to use: **`https://localhost:7008`**

### Updated Files:
- `ClientApp/src/app/services/auth.ts` → `https://localhost:7008/api/auth`
- `ClientApp/src/app/services/ticket.service.ts` → `https://localhost:7008/api/tickets`
- `ClientApp/src/app/services/user.service.ts` → `https://localhost:7008/api/users`

## SSL Certificate Warning

When using HTTPS with a self-signed certificate, your browser may show a security warning. This is normal for development.

### To Accept the Certificate:

1. **Chrome/Edge:**
   - Click "Advanced"
   - Click "Proceed to localhost (unsafe)"

2. **Firefox:**
   - Click "Advanced"
   - Click "Accept the Risk and Continue"

3. **Or use HTTP instead:**
   - If you prefer HTTP, change all API URLs back to `http://localhost:5081`
   - Update CORS to allow `http://localhost:4200`

## Testing

1. **Verify backend is running:**
   - Open: `https://localhost:7008/swagger`
   - Accept the SSL warning if shown
   - Swagger should load

2. **Test frontend connection:**
   - Open: `http://localhost:4200`
   - Try logging in
   - Check browser console (F12) for errors

## Troubleshooting

### Error: "NET::ERR_CERT_AUTHORITY_INVALID"
**Solution:** Accept the self-signed certificate (see above)

### Error: "Mixed Content"
**Solution:** Make sure frontend uses `http://localhost:4200` and backend uses `https://localhost:7008` (or both use HTTP)

### Error: "CORS policy"
**Solution:** CORS is configured to allow `http://localhost:4200` and `https://localhost:4200`

## Alternative: Use HTTP Only

If you want to avoid SSL certificate issues, you can use HTTP for both:

1. **Update all service files:**
   - Change `https://localhost:7008` to `http://localhost:5081`

2. **Backend will work on both ports**, but HTTP is simpler for development.

