# KISAN Expense Backend

A comprehensive backend API for the KISAN Expense Tracker application, built with Node.js, Express, and MongoDB.

## Features

- **User Authentication**: JWT-based authentication with secure password hashing
- **Expense Management**: Complete CRUD operations for farm expenses
- **Yield Tracking**: Record and manage crop yields with detailed analytics
- **Profit Analysis**: Advanced profit calculations by season, field, and crop
- **Analytics Dashboard**: Comprehensive farming analytics and insights
- **Report Generation**: Multiple report types (expenses, yields, comprehensive)
- **Data Validation**: Robust input validation using express-validator
- **Security**: Authentication middleware, input sanitization, and CORS protection

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: express-validator
- **Security**: bcryptjs for password hashing
- **CORS**: Cross-origin resource sharing support

## Getting Started

### Prerequisites

- Node.js 16+ and npm
- MongoDB (local installation or cloud service like MongoDB Atlas)

### Installation

1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Configure your environment variables in `.env`:
```env
PORT=8000
MONGODB_URI=mongodb://localhost:27017/kisan-expense
JWT_SECRET=your-super-secret-jwt-key
FRONTEND_URL=http://localhost:3000
```

5. Start MongoDB service (if running locally)

6. Start the development server:
```bash
npm run dev
```

The server will start on `http://localhost:8000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/logout` - Logout user

### Expenses
- `GET /api/expenses` - Get all expenses (with filtering/pagination)
- `GET /api/expenses/:id` - Get single expense
- `POST /api/expenses` - Create new expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense
- `GET /api/expenses/stats/summary` - Get expense statistics

### Yields
- `GET /api/yields` - Get all yields (with filtering/pagination)
- `GET /api/yields/:id` - Get single yield
- `POST /api/yields` - Create new yield record
- `PUT /api/yields/:id` - Update yield record
- `DELETE /api/yields/:id` - Delete yield record
- `GET /api/yields/stats/summary` - Get yield statistics

### Profit Analysis
- `GET /api/profit` - Get profit analysis (by season/field/crop/month/year)

### Analytics
- `GET /api/analytics` - Get comprehensive analytics data

### Reports
- `GET /api/reports/expenses` - Generate expense reports
- `GET /api/reports/yields` - Generate yield reports
- `GET /api/reports/comprehensive` - Generate comprehensive farm reports

### Health Check
- `GET /api/health` - Server health check

## Data Models

### User
- Personal information (name, email, farm details)
- Authentication data (password, JWT tokens)
- Farm configuration (size, crops, location)

### Expense
- Expense details (type, amount, date, category)
- Farm context (field, crop, season)
- Supplier and payment information
- Quantity and pricing data

### Yield
- Crop and harvest information
- Area and quantity measurements
- Quality and pricing data
- Weather and buyer information

## Authentication

The API uses JWT (JSON Web Token) based authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": ["Detailed error messages"]
}
```

## Validation

All endpoints include comprehensive input validation using express-validator. Invalid requests return detailed validation error messages.

## Development

### Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with auto-reload
- `npm test` - Run tests (when implemented)

### Project Structure

```
server/
├── middleware/          # Authentication and other middleware
├── models/             # MongoDB data models
├── routes/             # API route handlers
├── .env.example        # Environment configuration template
├── package.json        # Dependencies and scripts
├── server.js          # Main application file
└── README.md          # This file
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 8000 |
| `MONGODB_URI` | MongoDB connection string | mongodb://localhost:27017/kisan-expense |
| `JWT_SECRET` | JWT signing secret | (required) |
| `JWT_EXPIRE` | JWT expiration time | 30d |
| `FRONTEND_URL` | Frontend application URL | http://localhost:3000 |
| `NODE_ENV` | Environment mode | development |

## Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Input validation and sanitization
- CORS protection
- Rate limiting (can be added)
- SQL injection prevention (MongoDB)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please contact the development team or create an issue in the repository.
