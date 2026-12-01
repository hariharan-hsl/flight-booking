# Skyhop - Flight Booking Demo (React + Node + MongoDB Atlas)

```
flight-booking/
├── server/                    # Express API
│   ├── config/db.js           # Mongoose connection to Atlas
│   ├── controllers/           # Request logic
│   ├── middleware/            # Error handler
│   ├── models/Booking.js      # Mongoose schema
│   ├── routes/bookings.js     # /api/bookings routes
│   ├── .env.example           # Copy to .env and add your password
│   └── server.js              # App entry
└── client/                    # React (Vite) front end
    ├── src/api/               # fetch helpers
    ├── src/assets/            # SVG images
    ├── src/components/        # Hero, BookingForm, Destinations, BookingList
    ├── src/styles/index.css
    └── vite.config.js         # Proxies /api -> localhost:5000
```

## 1. MongoDB Atlas setup
1. In Atlas, create a database user and allow your IP under **Network Access**.
2. Create `server/.env` from the example and set your MongoDB connection string:
   ```bash
   cd server
   copy .env.example .env   # Windows
   ```
   Replace the placeholders in `MONGODB_URI`. URL-encode special characters in the password.
   Keep `.env` private; it is ignored by Git. Never put database credentials in source code.

If a database password was previously committed or shared, rotate it in Atlas before using it again.
If startup reports `bad auth`, update the database user's password in Atlas and replace the
password in `server/.env` (URL-encode special characters). Do not send the connection string
through chat or commit it.

## 2. Run the backend
```bash
cd server
npm install
npm run dev        # http://localhost:5000
```
You should see `MongoDB Atlas connected` then `API running on http://localhost:5000`.
The server exits with a clear error if `MONGODB_URI` is missing or MongoDB cannot be reached.

## 3. Run the frontend
```bash
cd client
npm install
npm run dev        # http://localhost:5173
```

## API
| Method | Route                         | Purpose            |
|--------|-------------------------------|--------------------|
| GET    | /api/health                   | Health check       |
| GET    | /api/bookings                 | Latest 20 bookings |
| POST   | /api/bookings                 | Create a booking   |
| PATCH  | /api/bookings/:id/cancel      | Cancel a booking   |
