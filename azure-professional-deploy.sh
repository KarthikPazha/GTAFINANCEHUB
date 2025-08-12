#!/bin/bash

echo "🏆 GTA Finance Hub - Professional Azure Deployment"
echo "=================================================="
echo ""
echo "This script will guide you through deploying your application"
echo "using the BEST approach: Azure App Service + Git Integration"
echo ""

# Colors for output
BLUE='\033[0;34m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}🎯 RECOMMENDED DEPLOYMENT ARCHITECTURE${NC}"
echo "├── Backend: Azure App Service (Node.js)"
echo "├── Frontend: Azure Static Web Apps"
echo "├── Database: Built-in (Mock data for competition)"
echo "├── CI/CD: Azure DevOps or GitHub Actions"
echo "└── Monitoring: Application Insights"
echo ""

echo -e "${YELLOW}📋 PRE-DEPLOYMENT CHECKLIST${NC}"
echo ""

# Function to check prerequisite
check_prereq() {
    local tool="$1"
    local description="$2"
    
    if command -v "$tool" &> /dev/null; then
        echo -e "✅ $description"
    else
        echo -e "❌ $description - Please install $tool"
        return 1
    fi
}

# Check prerequisites
check_prereq "az" "Azure CLI"
check_prereq "git" "Git"
check_prereq "node" "Node.js"
check_prereq "npm" "npm"

echo ""
echo -e "${BLUE}🚀 STEP-BY-STEP DEPLOYMENT GUIDE${NC}"
echo ""

echo -e "${GREEN}STEP 1: Prepare Your Repository${NC}"
echo "1. Push your code to Azure DevOps Git or GitHub"
echo "2. Ensure your repository has this structure:"
echo "   ├── backend-api/"
echo "   │   ├── package.json"
echo "   │   ├── server.js"
echo "   │   └── .env (don't commit this!)"
echo "   └── frontend/gta-banking-portal/"
echo "       ├── package.json"
echo "       ├── dist/ (after build)"
echo "       └── public/config.json"
echo ""

echo -e "${GREEN}STEP 2: Create Azure Resources${NC}"
echo "Run these Azure CLI commands:"
echo ""
echo "# Login to Azure"
echo "az login"
echo ""
echo "# Create Resource Group"
echo 'az group create --name "gta-finance-rg" --location "East US"'
echo ""
echo "# Create App Service Plan"
echo 'az appservice plan create --name "gta-finance-plan" --resource-group "gta-finance-rg" --sku B1 --is-linux'
echo ""
echo "# Create Backend Web App"
echo 'az webapp create --name "gta-finance-backend" --resource-group "gta-finance-rg" --plan "gta-finance-plan" --runtime "NODE|18-lts"'
echo ""
echo "# Create Frontend Static Web App (Alternative method)"
echo 'az staticwebapp create --name "gta-finance-frontend" --resource-group "gta-finance-rg" --source "https://github.com/yourusername/gta-finance-hub" --location "East US2" --branch "main" --app-location "/frontend/gta-banking-portal" --output-location "dist"'
echo ""

echo -e "${GREEN}STEP 3: Configure Backend Environment Variables${NC}"
echo 'az webapp config appsettings set --name "gta-finance-backend" --resource-group "gta-finance-rg" --settings JWT_SECRET="your-super-secure-production-key-32-chars-min" NODE_ENV="production" WEBSITE_NODE_DEFAULT_VERSION="18-lts"'
echo ""

echo -e "${GREEN}STEP 4: Setup Continuous Deployment${NC}"
echo "# Connect to Git repository (replace with your repo URL)"
echo 'az webapp deployment source config --name "gta-finance-backend" --resource-group "gta-finance-rg" --repo-url "https://dev.azure.com/yourorg/yourproject/_git/yourrepo" --branch "main" --manual-integration'
echo ""

echo -e "${GREEN}STEP 5: Test Your Deployment${NC}"
echo "1. Backend Health: https://gta-finance-backend.azurewebsites.net/api/health"
echo "2. Judge Credentials: https://gta-finance-backend.azurewebsites.net/api/test-credentials"
echo "3. Backend Login: POST https://gta-finance-backend.azurewebsites.net/api/auth/login"
echo "4. Frontend: https://gta-finance-frontend.azurestaticapps.net"
echo ""
echo -e "${YELLOW}🏆 COMPETITION JUDGE TESTING:${NC}"
echo "Available test accounts for judges:"
echo "• admin / admin123 (Administrator)"
echo "• user / user123 (Regular User)"
echo "• john.doe / password123 (Manager)"
echo "• jane.smith / secure456 (Manager)"
echo ""

echo -e "${GREEN}STEP 6: Update Frontend Configuration${NC}"
echo "Update your frontend config.json to point to the live backend:"
echo '{'
echo '  "apiBase": "https://gta-finance-backend.azurewebsites.net/api",'
echo '  "environment": "production"'
echo '}'
echo ""

echo -e "${YELLOW}💡 COMPETITION TIPS${NC}"
echo "• Use custom domain names for a professional look"
echo "• Enable Application Insights for monitoring"
echo "• Set up deployment slots for zero-downtime deployments"
echo "• Configure SSL certificates (automatic with App Service)"
echo "• Add health checks and monitoring alerts"
echo ""

echo -e "${BLUE}🎯 YOUR FINAL URLS (Update with your actual names)${NC}"
echo "Frontend: https://gta-finance-frontend.azurestaticapps.net"
echo "Backend:  https://gta-finance-backend.azurewebsites.net"
echo "Health:   https://gta-finance-backend.azurewebsites.net/api/health"
echo "Test Credentials: https://gta-finance-backend.azurewebsites.net/api/test-credentials"
echo "Login:    https://gta-finance-backend.azurewebsites.net/api/auth/login"
echo ""

echo -e "${GREEN}🎉 COMPETITION ADVANTAGES${NC}"
echo "✅ Professional enterprise architecture with JWT authentication"
echo "✅ Production-grade security with bcrypt password hashing"
echo "✅ Judge-friendly test credentials for easy evaluation"
echo "✅ Multiple user roles demonstrating all features"
echo "✅ Automatic scaling for high traffic"
echo "✅ Built-in SSL and security features"
echo "✅ CI/CD pipeline for rapid deployments"
echo "✅ Application monitoring and analytics"
echo "✅ Zero-downtime deployment capability"
echo "✅ Custom domain support"
echo "✅ Geographic distribution (CDN)"
echo ""

echo -e "${YELLOW}🏆 FOR COMPETITION JUDGES:${NC}"
echo "• Visit /api/test-credentials for login details"
echo "• Test accounts available: admin, user, managers"
echo "• Full JWT authentication with secure tokens"
echo "• All features accessible for comprehensive testing"
echo "• JUDGE_INSTRUCTIONS.md contains detailed testing guide"
echo ""

echo -e "${RED}⚠️  IMPORTANT NOTES${NC}"
echo "• Never commit secrets to Git (use Azure Key Vault for production)"
echo "• Test thoroughly in a staging environment first"
echo "• Monitor costs and set up billing alerts"
echo "• Configure backup and disaster recovery"
echo ""

echo "🚀 Ready to deploy your competition-winning application!"
echo "Follow the steps above and you'll have a professional-grade deployment!"
