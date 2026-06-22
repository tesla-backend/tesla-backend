# Tesla Site Backend API

Node.js / Express / MongoDB backend powering teslaint.netlify.app and its admin panel.

## What it manages

- Vehicle inventory & stock (auto status: In Stock / Low Stock / Out of Stock / Pre-Order)
- Energy products (Powerwall, Megapack, Solar Roof, Solar Panels)
- Shop / merch items
- Orders & crypto checkouts (BTC / ETH / USDT) for vehicles, energy, shop, FSD, reservations
- Contact & investor relations inquiries
- Investor accounts (simulated TSLA investment balances/shares)
- Deposit & withdrawal requests with admin approve/reject workflow

## 1. MongoDB Atlas setup

1. Create a free cluster at https://www.mongodb.com/cloud/atlas if you don't have one.
2. Create a database user (username + password).
3. Network Access → Add IP Address → Allow Access from Anywhere (0.0.0.0/0) so Render can connect.
4. Copy your connection string, it looks like:
   `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/tesla-int?retryWrites=true&w=majority`

## 2. Local setup (optional — your ISP has blocked port 27017 before, so testing locally may fail; deploying straight to Render is fine)

```bash
npm install
cp .env.example .env
# edit .env with your real MONGO_URI, JWT_SECRET, and crypto wallet addresses
npm run seed:admin   # creates your first admin login using SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD
npm run dev
```

## 3. Deploy to Render

1. Push this folder to a new GitHub repo (e.g. `tesla-backend`) under bydadminemmie.
2. On Render: New → Web Service → connect the repo.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add Environment Variables (same keys as `.env.example`):
   - `MONGO_URI`
   - `JWT_SECRET` (generate a long random string)
   - `ALLOWED_ORIGINS` (include `https://teslaint.netlify.app` and your future admin panel URL, comma-separated)
   - `BTC_ADDRESS`, `ETH_ADDRESS`, `USDT_TRC20_ADDRESS`
6. Deploy. Once live, run the seed script once via Render's Shell tab (or temporarily locally pointed at your Atlas URI):
   ```bash
   npm run seed:admin
   ```
   This creates your first admin login (`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` from your env vars).
7. Add a cron-job.org (or similar) ping to `https://your-backend.onrender.com/api/health` every 10 minutes to prevent free-tier spin-down, same as your other backends.

## API base routes

| Route | Notes |
|---|---|
| `POST /api/auth/login` | Admin login |
| `GET/POST/PUT/DELETE /api/vehicles` | Public GET, admin write |
| `GET/POST/PUT/DELETE /api/energy` | Public GET, admin write |
| `GET/POST/PUT/DELETE /api/shop` | Public GET, admin write |
| `POST /api/orders` | Public checkout submission |
| `GET/PATCH/DELETE /api/orders` | Admin order management |
| `POST /api/contact` | Public contact/investor form |
| `GET/PATCH/DELETE /api/contact` | Admin inbox |
| `POST /api/investors/register`, `/login` | Public investor portal |
| `GET/PATCH/DELETE /api/investors` | Admin investor management (balance, shares, status) |
| `POST /api/transactions` | Public deposit/withdrawal request |
| `GET/PATCH /api/transactions` | Admin approve/reject — approving auto-adjusts the investor's balance |
| `GET /api/dashboard` | Admin overview stats |

## Wiring the public storefront to this API

Your current teslaint.netlify.app is static HTML with hardcoded data. To make stock counts, orders, and the invest page live, the storefront's JS needs to `fetch()` from this API instead of using hardcoded numbers — happy to wire that up next if you want the storefront fully dynamic too.
