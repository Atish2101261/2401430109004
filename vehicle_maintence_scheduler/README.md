# Vehicle Maintenance Scheduler

A Node.js/Express service that tracks vehicles and their maintenance logs/schedules, identifying overdue tasks via a background checker daemon.

## Features

- **Vehicles CRUD**: Manage fleet details (license plate, make, model, year, current mileage).
- **Maintenance Scheduler CRUD**: Schedule maintenance events (e.g., Oil Change, Brake Service) based on date or target mileage.
- **Overdue Daemon**: Background worker automatically marks scheduled tasks as `overdue` when:
  1. The task's `dueDate` has passed.
  2. The vehicle's `mileage` exceeds the `dueMileage`.
- **Integrated Logging**: Integrates directly with the sibling `logging_middleware` package to stream structured JSON logs for all requests.

---

## Setup & Running

```bash
cd vehicle_maintence_scheduler
npm install
npm run dev        # Starts with nodemon on port 3002
# or
npm start          # Starts production server
```

The service runs on **`http://localhost:3002`**.

---

## API Reference

### 1. Vehicles (`/api/vehicles`)

| Method | Endpoint | Description |
|---|---|---|
| **GET** | `/api/vehicles` | List all vehicles |
| **POST** | `/api/vehicles` | Add a new vehicle |
| **GET** | `/api/vehicles/:id` | Fetch specific vehicle details |
| **PATCH** | `/api/vehicles/:id` | Update vehicle parameters (e.g., update current mileage) |
| **DELETE** | `/api/vehicles/:id` | Remove a vehicle |

#### POST `/api/vehicles` payload:
```json
{
  "licensePlate": "MH-12-GP-5678",
  "make": "Hyundai",
  "model": "Creta",
  "year": 2022,
  "mileage": 28000
}
```

---

### 2. Maintenance Schedules (`/api/maintenance`)

| Method | Endpoint | Description |
|---|---|---|
| **GET** | `/api/maintenance` | List all maintenance tasks |
| **POST** | `/api/maintenance` | Schedule a new task |
| **GET** | `/api/maintenance/:id` | Fetch task details |
| **GET** | `/api/maintenance/vehicle/:vehicleId` | Fetch all tasks for a specific vehicle |
| **PATCH** | `/api/maintenance/:id` | Update task details |
| **PATCH** | `/api/maintenance/:id/complete` | Mark task as completed |
| **DELETE** | `/api/maintenance/:id` | Cancel/delete task |

#### POST `/api/maintenance` payload:
```json
{
  "vehicleId": "uuid-here",
  "taskType": "Oil Change",
  "dueDate": "2026-06-15",
  "dueMileage": 30000,
  "cost": 1500,
  "technician": "Ramesh Kumar"
}
```
