#!/bin/bash

echo "🔧 Generating Secure JWT Secret for Production"
echo "============================================="

# Generate a secure 32-byte JWT secret
JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")

echo ""
echo "✅ Generated secure JWT secret:"
echo "JWT_SECRET=$JWT_SECRET"
echo ""
echo "🔐 IMPORTANT SECURITY INSTRUCTIONS:"
echo "1. Copy this JWT_SECRET to your Azure App Service environment variables"
echo "2. NEVER commit this secret to Git"
echo "3. Use Azure Key Vault for production secrets"
echo ""
echo "📋 Azure CLI Command to set this secret:"
echo "az webapp config appsettings set \\"
echo "  --name \"gta-finance-backend\" \\"
echo "  --resource-group \"gta-finance-rg\" \\"
echo "  --settings JWT_SECRET=\"$JWT_SECRET\""
echo ""
echo "🚀 Your backend is now ready for secure deployment!"
