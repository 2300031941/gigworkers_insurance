# GigShield - Insurance for Gig Workers

## Prerequisites

- **Java 17** or higher
- **Maven 3.8+**
- **Node.js 18+** and npm
- **MongoDB** running on `localhost:27017`

## Project Structure

```
dev/
├── backend/          # Spring Boot application
│   ├── src/main/java/com/giginsurance/
│   │   ├── config/       # Security, JWT, DataInitializer
│   │   ├── controller/   # REST controllers
│   │   ├── dto/          # Data Transfer Objects
│   │   ├── model/        # MongoDB document models
│   │   ├── repository/   # Spring Data MongoDB repos
│   │   └── service/      # Business logic + fraud detection
│   └── src/main/resources/
│       └── application.properties
│
├── frontend/         # React + Vite application
│   ├── src/
│   │   ├── components/   # Sidebar
│   │   ├── context/      # AuthContext
│   │   ├── pages/        # All page components
│   │   ├── services/     # Axios API service
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json
```

## Setup Instructions

### 1. Start MongoDB

Make sure MongoDB is running on `localhost:27017`. The database `gig_insurance` will be created automatically.

```bash
mongod
```

### 2. Run Backend

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`.

### 3. Run Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend will start on `http://localhost:5173`.

## Default Credentials

**Admin Login:**
- Email: `admin@giginsurance.com`
- Password: `admin123`

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new gig worker |
| POST | `/api/auth/login` | Login (user or admin) |

### User
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/user/profile` | Get authenticated user profile |

### Earnings
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/earnings` | Add weekly earnings |
| GET | `/api/earnings` | Get user's earnings |
| GET | `/api/earnings/{userId}` | Get earnings by user ID |

### Claims
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/claims` | Create new claim |
| GET | `/api/claims` | Get user's claims |
| GET | `/api/claims/{userId}` | Get claims by user ID |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/users` | List all users |
| GET | `/api/admin/user/{id}` | Get user details |
| GET | `/api/admin/claims?status=` | List/filter claims |
| PUT | `/api/admin/claims/{id}/approve` | Approve claim |
| PUT | `/api/admin/claims/{id}/reject` | Reject claim |

## Fraud Detection Rules

The system automatically evaluates claims against these rules:

1. **Low Working Hours**: Working hours < 10h triggers flag
2. **Earnings Drop**: >70% drop from previous week triggers flag
3. **Frequent Claims**: >3 claims within 14 days triggers flag
4. **High Claim Ratio**: Claim amount disproportionate to earnings triggers flag

Flagged claims are set to "Under Review" for manual admin approval.
Clean claims are auto-approved with 60% of average weekly earnings as payout.

## Features

- JWT-based authentication with role separation (USER/ADMIN)
- Secure password hashing with BCrypt
- Input validation on all endpoints
- CORS configured for frontend
- MongoDB for persistent storage
- Recharts for earnings visualization
- Toast notifications for user feedback
- Responsive design with sidebar navigation
- Claim status filtering for admin
- Fraud detection with detailed reasons
