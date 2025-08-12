#!/bin/bash

echo "🚀 GTA Finance Hub - Complete End-to-End Testing"
echo "================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counter
TESTS_PASSED=0
TESTS_FAILED=0

# Function to run test
run_test() {
    local test_name="$1"
    local test_command="$2"
    local expected_status="$3"
    
    echo -e "\n${BLUE}Testing: ${test_name}${NC}"
    echo "Command: $test_command"
    
    if eval "$test_command"; then
        if [[ $? -eq ${expected_status:-0} ]]; then
            echo -e "${GREEN}✅ PASS: $test_name${NC}"
            ((TESTS_PASSED++))
        else
            echo -e "${RED}❌ FAIL: $test_name (wrong exit status)${NC}"
            ((TESTS_FAILED++))
        fi
    else
        echo -e "${RED}❌ FAIL: $test_name${NC}"
        ((TESTS_FAILED++))
    fi
}

# 1. Test Backend Health
run_test "Backend Health Check" "curl -s http://localhost:3001/api/health | grep -q 'OK'"

# 2. Test Backend Authentication
run_test "Backend Login (Admin)" "curl -s -X POST http://localhost:3001/api/auth/login -H 'Content-Type: application/json' -d '{\"username\":\"admin\",\"password\":\"admin123\"}' | grep -q 'token'"

# Get a valid token for authenticated requests
TOKEN=$(curl -s -X POST http://localhost:3001/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"username":"admin","password":"admin123"}' | \
    grep -o '"token":"[^"]*"' | cut -d'"' -f4)

if [[ -n "$TOKEN" ]]; then
    echo -e "${GREEN}🔑 Token obtained: ${TOKEN:0:20}...${NC}"
    
    # 3. Test Protected Endpoints
    run_test "Backend Accounts API" "curl -s -H 'Authorization: Bearer $TOKEN' http://localhost:3001/api/accounts | grep -q 'accounts'"
    run_test "Backend Transactions API" "curl -s -H 'Authorization: Bearer $TOKEN' http://localhost:3001/api/transactions | grep -q 'transactions'"
    run_test "Backend Loans API" "curl -s -H 'Authorization: Bearer $TOKEN' http://localhost:3001/api/loans | grep -q 'loans'"
    run_test "Backend Market API" "curl -s -H 'Authorization: Bearer $TOKEN' http://localhost:3001/api/market/stocks | grep -q 'stocks'"
else
    echo -e "${RED}❌ Could not obtain token, skipping authenticated tests${NC}"
    ((TESTS_FAILED+=4))
fi

# 4. Test Frontend is Running
run_test "Frontend Server" "curl -s http://localhost:4174 | grep -q 'html'"

# 5. Test Frontend Proxy to Backend
run_test "Frontend Proxy Health" "curl -s http://localhost:4174/api/health | grep -q 'OK'"

if [[ -n "$TOKEN" ]]; then
    run_test "Frontend Proxy Accounts" "curl -s -H 'Authorization: Bearer $TOKEN' http://localhost:4174/api/accounts | grep -q 'accounts'"
fi

# 6. Test Dynamic Configuration
run_test "Runtime Config Available" "curl -s http://localhost:4174/config.json | grep -q 'apiBase'"

# Summary
echo -e "\n${BLUE}=================================================${NC}"
echo -e "${BLUE}Test Results Summary${NC}"
echo -e "${BLUE}=================================================${NC}"
echo -e "${GREEN}Tests Passed: $TESTS_PASSED${NC}"
echo -e "${RED}Tests Failed: $TESTS_FAILED${NC}"

if [[ $TESTS_FAILED -eq 0 ]]; then
    echo -e "\n${GREEN}🎉 ALL TESTS PASSED! Your application is ready for deployment.${NC}"
    echo -e "\n${YELLOW}Next Steps for Azure DevOps Deployment:${NC}"
    echo "1. 📦 Frontend uses dynamic /api base with Vite proxy"
    echo "2. 🔧 Backend runs on configurable PORT (default 3001)"
    echo "3. 🌐 Runtime config.json allows post-deployment API base changes"
    echo "4. 🔐 JWT authentication works end-to-end"
    echo "5. 📊 All data endpoints return live data when backend available"
    echo "6. 🛡️ Graceful fallback to mock data if backend unavailable"
    
    echo -e "\n${YELLOW}For Azure DevOps:${NC}"
    echo "- Set backend environment variable: PORT=\$WEBSITES_PORT"
    echo "- Frontend will automatically use /api proxy or adjust config.json"
    echo "- Update config.json in Azure with: {\"apiBase\": \"https://your-backend-url/api\"}"
else
    echo -e "\n${RED}❌ Some tests failed. Please check the issues above.${NC}"
    
    echo -e "\n${YELLOW}Common fixes:${NC}"
    echo "- Ensure backend is running: cd backend-api && npm start"
    echo "- Ensure frontend is running: cd frontend/gta-banking-portal && npm run dev"
    echo "- Check if ports 3001 and 4174 are available"
fi

echo -e "\n${BLUE}Current Application URLs:${NC}"
echo "🎯 Frontend: http://localhost:4174"
echo "🚀 Backend: http://localhost:3001"
echo "❤️ Health Check: http://localhost:3001/api/health"
echo "🔐 Login Test: admin/admin123, user/user123"
