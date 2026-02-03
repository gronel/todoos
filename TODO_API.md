# Todo API Module with TypeORM and MySQL

## Setup Instructions

### 1. Install MySQL
Make sure you have MySQL installed and running on your system.

### 2. Configure Database
Update the database credentials in `.env.local`:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_NAME=todos_db
```

### 3. Create Database
Create the database manually or let TypeORM create it:
```sql
CREATE DATABASE todos_db;
```

### 4. Run the Application
```bash
npm run dev
```

## API Endpoints

### Get All Todos
- **GET** `/api/todos`
- Returns an array of all todos

### Create Todo
- **POST** `/api/todos`
- Body:
  ```json
  {
    "title": "Task title",
    "description": "Task description (optional)",
    "completed": false
  }
  ```

### Get Single Todo
- **GET** `/api/todos/:id`
- Returns a single todo by ID

### Update Todo
- **PUT** `/api/todos/:id`
- Body:
  ```json
  {
    "title": "Updated title",
    "description": "Updated description",
    "completed": true
  }
  ```

### Delete Todo
- **DELETE** `/api/todos/:id`
- Deletes a todo by ID

## Project Structure

```
/entities
  /Todo.ts           - TypeORM entity definition
/lib
  /data-source.ts    - TypeORM data source configuration
  /db.ts             - Database connection utility
/app/api/todos
  /route.ts          - GET all & POST endpoints
  /[id]/route.ts     - GET, PUT, DELETE endpoints
```

## Testing the API

Using curl:

```bash
# Create a todo
curl -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "My first todo", "description": "Test todo"}'

# Get all todos
curl http://localhost:3000/api/todos

# Update a todo
curl -X PUT http://localhost:3000/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'

# Delete a todo
curl -X DELETE http://localhost:3000/api/todos/1
```
