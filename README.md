# Shipping Charge Estimator API

REST API to calculate shipping charges for a B2B e-commerce marketplace connecting **Kirana stores**, **sellers**, and **warehouses** across India.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB (Mongoose ODM)
- **Caching:** node-cache (in-memory)
- **Validation:** express-validator
- **Testing:** Jest + Supertest

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB running locally (default port 27017)

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env` file (one is already provided):

```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/shipping-charge-estimator
NODE_ENV=development
```

### Seed the Database

```bash
npm run seed
```

### Start the Server

```bash
npm run dev
```

Server starts at `http://localhost:3000`.

## API Endpoints

### 1. Get Nearest Warehouse

```
GET /api/v1/warehouse/nearest?sellerId=SELL-001&productId=PROD-001
```

**Response:**
```json
{
  "success": true,
  "warehouseId": "WH-001",
  "warehouseName": "BLR_Warehouse",
  "warehouseLocation": { "lat": 12.99999, "long": 77.923273 },
  "distanceKm": 30.46
}
```

### 2. Get Shipping Charge

```
GET /api/v1/shipping-charge?warehouseId=WH-001&customerId=CUST-003&deliverySpeed=standard&productId=PROD-001
```

**Response:**
```json
{
  "success": true,
  "shippingCharge": 150.00,
  "details": {
    "distanceKm": 36.72,
    "transportMode": "Mini Van",
    "deliverySpeed": "standard",
    "weightKg": 0.5
  }
}
```

### 3. Calculate Full Shipping (End-to-End)

```
POST /api/v1/shipping-charge/calculate
Content-Type: application/json

{
  "sellerId": "SELL-001",
  "customerId": "CUST-003",
  "deliverySpeed": "express",
  "productId": "PROD-001"
}
```

**Response:**
```json
{
  "success": true,
  "shippingCharge": 180.00,
  "nearestWarehouse": {
    "warehouseId": "WH-001",
    "warehouseName": "BLR_Warehouse",
    "warehouseLocation": { "lat": 12.99999, "long": 77.923273 }
  },
  "details": {
    "distanceKm": 36.72,
    "transportMode": "Mini Van",
    "deliverySpeed": "express",
    "weightKg": 0.5
  }
}
```

## Transport Modes

| Distance          | Mode      | Rate (₹/km/kg) |
|-------------------|-----------|-----------------|
| ≥ 500 km          | Aeroplane | 1               |
| ≥ 100 & < 500 km  | Truck     | 2               |
| < 100 km          | Mini Van  | 3               |

## Delivery Speeds

- **Standard:** ₹10 flat courier charge + base shipping charge
- **Express:** Standard charge + ₹1.2 per kg surcharge

## Running Tests

```bash
npm test
```

## Project Structure

```
├── server.js                    # Entry point
├── src/
│   ├── app.js                   # Express app setup
│   ├── config/db.js             # MongoDB connection
│   ├── models/                  # Mongoose schemas
│   ├── services/                # Business logic
│   ├── controllers/             # HTTP handlers
│   ├── routes/                  # Route definitions
│   ├── middleware/               # Error handler, validation
│   ├── utils/                   # Haversine distance, transport strategy
│   ├── errors/                  # Custom AppError class
│   ├── cache/                   # In-memory cache singleton
│   └── data/seed.js             # Database seeder
└── tests/                       # Jest test suites
```
