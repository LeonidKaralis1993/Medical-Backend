# IPFS Configuration Guide

## 🔧 Current Configuration

The IPFS service is currently configured to use public gateways that don't require authentication.

## 🌐 Available Options

### Option 1: Public Gateways (Current - No Setup Required)

✅ **Currently Active** - Uses Cloudflare IPFS gateway

- **Pros**: No setup required, free, works immediately
- **Cons**: Rate limited, less reliable for production

### Option 2: Infura IPFS (Recommended for Production)

🚀 **Best for Production**

#### Setup Steps:

1. **Get Infura Account:**
   - Visit [infura.io](https://infura.io/)
   - Create free account
   - Create new IPFS project
   - Get Project ID and Project Secret

2. **Add Environment Variables:**
   Create `.env` file in project root:

   ```env
   # IPFS Configuration (Infura)
   INFURA_PROJECT_ID=your_project_id_here
   INFURA_PROJECT_SECRET=your_project_secret_here
   IPFS_PROVIDER=infura
   ```

3. **The service will automatically detect and use Infura credentials**

### Option 3: Local IPFS Node

🏠 **Best for Development**

#### Setup Steps:

1. **Install IPFS:**

   ```bash
   # Linux/Mac
   wget https://dist.ipfs.io/go-ipfs/v0.20.0/go-ipfs_v0.20.0_linux-amd64.tar.gz
   tar -xvzf go-ipfs_v0.20.0_linux-amd64.tar.gz
   sudo mv go-ipfs/ipfs /usr/local/bin/ipfs

   # Or using package manager
   brew install ipfs  # Mac
   ```

2. **Initialize and Start:**

   ```bash
   ipfs init
   ipfs daemon
   ```

3. **Set Environment Variable:**
   ```env
   IPFS_PROVIDER=local
   ```

### Option 4: Custom Gateway

🔧 **Custom Configuration**

Set these environment variables:

```env
IPFS_PROVIDER=custom
IPFS_HOST=your-custom-gateway.com
IPFS_PORT=443
IPFS_PROTOCOL=https
```

## 🔄 Switching Between Providers

The service automatically detects configuration based on environment variables:

1. **Check for Infura credentials**
2. **Check for local IPFS**
3. **Check for custom gateway**
4. **Fall back to public gateways**

## 🧪 Testing Your Configuration

Test the IPFS connection:

```bash
# Test the demo endpoint
curl -X GET http://localhost:3000/users/test-user/demo

# Or process data endpoint
curl -X GET http://localhost:3000/users/test-user/process-data
```

## 🚨 Troubleshooting

### Common Issues:

1. **"project id required"** → Set up Infura credentials or use public gateway
2. **"connection refused"** → Check if local IPFS daemon is running
3. **"timeout"** → Try different public gateway or check network

### Error Solutions:

- **Rate limiting**: Use Infura or local node
- **Gateway down**: Service automatically tries fallback gateways
- **Network issues**: Check firewall and internet connection

## 📊 Performance Comparison

| Provider       | Speed      | Reliability | Cost      | Setup  |
| -------------- | ---------- | ----------- | --------- | ------ |
| Public Gateway | ⭐⭐       | ⭐⭐        | Free      | None   |
| Infura         | ⭐⭐⭐⭐   | ⭐⭐⭐⭐⭐  | Free tier | Easy   |
| Local IPFS     | ⭐⭐⭐⭐⭐ | ⭐⭐⭐      | Free      | Medium |
| Custom Gateway | Varies     | Varies      | Varies    | Hard   |

## 🎯 Recommendations

- **Development**: Use public gateways or local IPFS
- **Production**: Use Infura IPFS with proper credentials
- **High Volume**: Consider dedicated IPFS infrastructure
