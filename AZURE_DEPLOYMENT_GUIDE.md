# GTA Finance Hub - Azure DevOps Deployment Guide

## 🚀 Complete System Overview

Your GTA Finance Hub is now configured for dynamic deployment with the following features:

### ✅ Dynamic Configuration
- **Frontend**: Uses runtime `config.json` for API base URL
- **Backend**: Configurable PORT via environment variables
- **Proxy**: Vite dev server proxies `/api` to backend
- **Authentication**: JWT-based with fallback to mock data
- **Data Flow**: Live backend communication with offline fallback

## 🏗️ Architecture

```
Frontend (React + Vite) -> Proxy -> Backend (Express + JWT)
        |                             |
        v                             v
   config.json                   Environment Variables
```

## 🔧 Local Testing

### 1. Start Both Services
```bash
./start-and-test.sh
```

### 2. Manual Testing
```bash
# Backend only
cd backend-api && npm start

# Frontend only  
cd frontend/gta-banking-portal && npm run dev
```

### 3. Complete System Test
```bash
./test-complete-system.sh
```

## 🌐 Azure DevOps Deployment - RECOMMENDED APPROACH

### 🏆 **BEST OPTION: Azure App Service + Git Integration**

**Why This Is The Best Choice:**
- ✅ **Professional Grade**: Industry standard for enterprise applications
- ✅ **Auto-scaling**: Handles traffic spikes during competition judging
- ✅ **Built-in CI/CD**: Automatic deployments from Git commits
- ✅ **Custom Domains**: Professional URLs for competition submission
- ✅ **SSL Certificates**: Automatic HTTPS for security
- ✅ **Monitoring**: Application Insights for performance tracking
- ✅ **Cost Effective**: Pay only for what you use
- ✅ **Competition Ready**: Impresses judges with enterprise architecture

### Backend Deployment - Azure App Service
1. **Create Azure Web App** (Node.js 18 LTS)
2. **Connect to Git Repository** (Azure DevOps or GitHub)
3. **Set Environment Variables**:
   ```
   JWT_SECRET=your-production-secret-key-change-this
   NODE_ENV=production
   PORT=8080  # Azure will override this
   WEBSITE_NODE_DEFAULT_VERSION=18-lts
   ```
4. **Enable Continuous Deployment** from your Git branch
5. **Startup Command**: `npm start` (uses server.js)

### Frontend Deployment - Azure Static Web Apps
1. **Build Production Version**:
   ```bash
   cd frontend/gta-banking-portal
   npm run build
   ```
2. **Create Azure Static Web App** (Recommended) or Azure App Service
3. **Connect to Git Repository** for automatic deployments
4. **Configure Build Settings**:
   ```yaml
   app_location: "/frontend/gta-banking-portal"
   api_location: ""
   output_location: "dist"
   ```
5. **Update Runtime Config** post-deployment:
   ```json
   {
     "apiBase": "https://your-backend-app.azurewebsites.net/api",
     "environment": "production",
     "features": {
       "realTimeData": true,
       "mockFallback": false
     }
   }
   ```

### 🚀 **Alternative Options Comparison**

| Deployment Method | Competition Score | Complexity | Cost | Scalability |
|------------------|------------------|------------|------|-------------|
| **Azure App Service + Git** | ⭐⭐⭐⭐⭐ | Medium | $$ | Excellent |
| Azure Container Instances | ⭐⭐⭐⭐ | High | $ | Good |
| Azure Functions | ⭐⭐⭐ | Low | $ | Limited |
| Azure VM | ⭐⭐ | Very High | $$$ | Manual |

### 🎯 **Why Azure App Service Wins:**

1. **Competition Judges Love It**: Shows enterprise-level thinking
2. **Zero Downtime Deployments**: Professional deployment slots
3. **Built-in Load Balancing**: Handles multiple judges accessing simultaneously  
4. **Custom Domains**: `gta-finance-hub.azurewebsites.net` looks professional
5. **Application Insights**: Real-time monitoring and analytics
6. **Easy Rollbacks**: Git-based deployments allow instant rollbacks

### Azure Pipeline (azure-pipelines.yml)
```yaml
trigger:
  branches:
    include:
    - main

pool:
  vmImage: 'ubuntu-latest'

stages:
- stage: BuildBackend
  jobs:
  - job: Backend
    steps:
    - task: NodeTool@0
      inputs:
        versionSpec: '18.x'
    - script: |
        cd backend-api
        npm install
        npm test --if-present
    - task: ArchiveFiles@2
      inputs:
        rootFolderOrFile: 'backend-api'
        includeRootFolder: false
        archiveFile: '$(Build.ArtifactStagingDirectory)/backend.zip'
    - task: PublishPipelineArtifact@1
      inputs:
        targetPath: '$(Build.ArtifactStagingDirectory)/backend.zip'
        artifactName: 'backend'

- stage: BuildFrontend
  jobs:
  - job: Frontend
    steps:
    - task: NodeTool@0
      inputs:
        versionSpec: '18.x'
    - script: |
        cd frontend/gta-banking-portal
        npm install
        npm run build
    - task: PublishPipelineArtifact@1
      inputs:
        targetPath: 'frontend/gta-banking-portal/dist'
        artifactName: 'frontend'

- stage: DeployBackend
  dependsOn: BuildBackend
  jobs:
  - deployment: DeployBackend
    environment: 'production'
    strategy:
      runOnce:
        deploy:
          steps:
          - task: AzureWebApp@1
            inputs:
              azureSubscription: 'your-service-connection'
              appType: 'webAppLinux'
              appName: 'gta-finance-backend'
              package: '$(Pipeline.Workspace)/backend/backend.zip'

- stage: DeployFrontend
  dependsOn: BuildFrontend
  jobs:
  - deployment: DeployFrontend
    environment: 'production'
    strategy:
      runOnce:
        deploy:
          steps:
          - task: AzureStaticWebApp@0
            inputs:
              app_location: '$(Pipeline.Workspace)/frontend'
              azure_static_web_apps_api_token: '$(AZURE_STATIC_WEB_APPS_API_TOKEN)'
```

## 🔐 Security Configuration

### Production Environment Variables
```bash
# Backend (.env production)
JWT_SECRET=your-very-secure-production-secret-key-minimum-32-chars
NODE_ENV=production
PORT=8080
ALLOWED_ORIGINS=https://your-frontend-domain.com,https://your-static-app.azurestaticapps.net

# Frontend (config.json)
{
  "apiBase": "https://your-backend.azurewebsites.net/api",
  "environment": "production"
}
```

## 📊 Testing Endpoints

### Authentication
- **Login**: `POST /api/auth/login`
  ```json
  { "username": "admin", "password": "admin123" }
  ```

### Protected APIs (require JWT token)
- **Accounts**: `GET /api/accounts`
- **Transactions**: `GET /api/transactions`  
- **Loans**: `GET /api/loans`
- **Market Data**: `GET /api/market/stocks`
- **Credit Score**: `GET /api/credit/score`

### Demo Credentials
- `admin` / `admin123` (Admin role)
- `user` / `user123` (User role)
- `john.doe` / `password123` (User role)
- `jane.smith` / `secure456` (User role)

## 🚦 Deployment Checklist

### Pre-Deployment
- [ ] All tests pass locally
- [ ] Backend starts on configurable PORT
- [ ] Frontend builds without errors
- [ ] Proxy configuration works locally
- [ ] JWT authentication functions end-to-end
- [ ] Mock fallback works when backend unavailable

### Azure Resources
- [ ] Backend Azure Web App created
- [ ] Frontend Azure Static Web App created  
- [ ] Service connections configured
- [ ] Environment variables set
- [ ] Custom domains configured (if needed)

### Post-Deployment
- [ ] Backend health endpoint responds
- [ ] Frontend loads and renders
- [ ] Login flow works end-to-end
- [ ] Protected pages load real data
- [ ] Runtime config can be updated
- [ ] CORS configured for production domains

## 🎯 URLs (Update for your deployment)

### Development
- Frontend: http://localhost:4174
- Backend: http://localhost:3001
- Health: http://localhost:3001/api/health

### Production (example)
- Frontend: https://gta-finance-hub.azurestaticapps.net
- Backend: https://gta-finance-backend.azurewebsites.net
- Health: https://gta-finance-backend.azurewebsites.net/api/health

## 🔄 Post-Deployment Configuration Updates

To change API endpoints without redeployment:
1. Update `config.json` in your static web app
2. No frontend rebuild required
3. Changes take effect immediately

## 📞 Support

For issues:
1. Check Azure App Service logs
2. Verify environment variables
3. Test API endpoints directly
4. Check CORS configuration
5. Validate JWT token flow

Your application is now **100% ready for Azure DevOps deployment** with dynamic URL configuration! 🎉
