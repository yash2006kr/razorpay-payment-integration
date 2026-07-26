# Razorpay QR Payment Integration

A full-stack demo website for collecting payments with:

- Razorpay Checkout for cards, UPI, wallets, netbanking, EMI, and pay-later methods supported by your Razorpay account.
- Direct UPI QR code generation using your UPI ID.
- Manual payment review for bank transfer or cash on delivery.
- Optional MongoDB persistence. Without MongoDB, the app still runs with demo products and in-memory orders.

## Run Locally

Open two terminals.

Backend:

```bash
cd backend
npm install
copy .env.example .env
npm start
```

Frontend:

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open `http://localhost:5173` or `http://127.0.0.1:5173`.

## What You Need To Add

1. Create a Razorpay account at `https://razorpay.com`.
2. Complete Razorpay KYC if you want live payments.
3. In the Razorpay dashboard, go to API Keys and generate keys.
4. Add these to `backend/.env`:

```bash
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
```

5. Add your UPI ID for direct QR payments:

```bash
MERCHANT_UPI_ID=yourupiid@bank
MERCHANT_NAME=Your Store Name
```

6. Optional: add MongoDB if you want orders saved after the server restarts:

```bash
MONGODB_URI=mongodb://127.0.0.1:27017/razorpay-payment-demo
```

## Important Notes

- Keep `RAZORPAY_KEY_SECRET` only in the backend `.env`. Never put it in React code.
- Use Razorpay test mode first. Test success, failure, refunds, and edge cases before using live keys.
- Razorpay Checkout is the recommended way to support many payment methods because Razorpay decides which methods your account can accept.
- Direct UPI QR payments are manual in this project. Always verify the payment in your bank app or Razorpay dashboard before delivering an order.

## Useful Test Details

- Backend health: `http://localhost:5000/api/health`
- Products API: `http://localhost:5000/api/products`
- Frontend env: `frontend/.env`
- Backend env: `backend/.env`
