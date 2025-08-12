# 🚀 QUICK START BACKEND - COPY & PASTE COMMANDS

## Step 1: Open NEW Terminal Window
Press `Cmd + T` (new tab) or `Cmd + N` (new window)

## Step 2: Copy and Paste These Commands ONE BY ONE:

### Navigate to backend directory:
```bash
cd /Users/karthikpazhanivelu/GTAFinanceHub/backend-api
```

### Install dependencies:
```bash
npm install
```

### Start the server:
```bash
node server.js
```

## Expected Output:
```
🔐 JWT Authentication: Demo mode for competition judges
📋 Test Credentials Available:
   - admin / admin123 (Administrator)
   - user / user123 (Regular User)
   - john.doe / password123 (Manager)
Server running on port 3001
```

## After Server Starts:
- Test: http://localhost:3001/
- Test: http://localhost:3001/api/health
- Test: http://localhost:3001/api/test-credentials

## If It Still Doesn't Work:
1. Check if port 3001 is busy: `lsof -i :3001`
2. Kill any process on port 3001: `kill -9 $(lsof -t -i:3001)`
3. Try starting again: `node server.js`

## Keep This Terminal Open!
Leave the backend server running and use your frontend at http://localhost:4186/
