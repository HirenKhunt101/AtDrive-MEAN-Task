
## Setup Instructions

### 1. Clone & Navigate
```bash
cd "Atdrive Task"
```

### 2. Setup MySQL Database
```sql
-- Log into MySQL and create the database:
CREATE DATABASE meanapp;
```

### 3. Setup Backend
```bash
cd backend
npm install
```

### 4. Configure Environment Variables
Edit `backend/.env` with your actual values:
```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/meanapp
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=your_mysql_password
MYSQL_DATABASE=meanapp
JWT_SECRET=your_secret_key_here
WEATHER_API_KEY=your_openweathermap_api_key
```


### 5. Setup Frontend
```bash
cd frontend
npm install
```

---

## Running the Application

### Start Backend Server
```bash
cd backend
npm run dev
```
The API server will start at **http://localhost:3000**

### Start Angular Frontend
```bash
cd frontend
ng serve
```
The Angular app will be available at **http://localhost:4200**


## Testing

### Run Backend Tests
```bash
cd backend
npm test
```
