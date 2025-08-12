# Quick Command Reference

## The Issue You Were Having
You were trying to run:
```bash
node node_modules/vite/bin/vite.js --host
```

**❌ Problem**: You were running this from `/Users/karthikpazhanivelu/GTAFinanceHub/` 
**✅ Solution**: Vite is installed in `/Users/karthikpazhanivelu/GTAFinanceHub/frontend/gta-banking-portal/`

## ✅ FIXED COMMANDS - Use These Instead!

### From GTAFinanceHub root directory:
```bash
# Start both servers (recommended)
./start-all.sh

# Or start them separately:
./start-backend.sh    # Backend only
./start-frontend.sh   # Frontend only

# The OLD WAY that caused the error:
# ❌ node node_modules/vite/bin/vite.js --host  # WRONG - vite not in root!

# The CORRECT WAY:
# ✅ ./start-frontend.sh  # This navigates to the right directory automatically
```

### If you want to run manually from frontend directory:
```bash
cd frontend/gta-banking-portal
node node_modules/vite/bin/vite.js --host --port 4173
```

## Access URLs
- **Frontend (Development)**: http://localhost:4174 (or http://localhost:4173)
- **Backend API**: http://localhost:3001

## 🎯 NEVER DO THIS AGAIN:
```bash
# ❌ WRONG - This will ALWAYS fail from root directory:
node node_modules/vite/bin/vite.js --host

# ✅ CORRECT - Use these instead:
./start-frontend.sh     # From root directory
./start-backend.sh      # From root directory  
./start-all.sh         # Starts both servers
```

## Login Credentials
- **admin** / **admin123**
- **user** / **user123**

## Key Points
1. **Always check your current directory** with `pwd`
2. **Vite is installed in the frontend project**, not the root
3. **Use the automated start-all.sh script** for convenience
4. **Both servers need to be running** for full functionality

## Quick Test
```bash
# Test backend
curl http://localhost:3001/api/health

# Test frontend
curl http://localhost:4173
```
