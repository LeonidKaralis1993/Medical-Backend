# AES Encryption + IPFS Integration Guide

This guide explains how to use AES encryption with IPFS to securely store user data in your NestJS application.

## 🎯 Overview

The implementation provides a complete workflow for:

1. **Data Generation**: Creating mock user data
2. **AES Encryption**: Encrypting sensitive data with AES-256
3. **IPFS Upload**: Storing encrypted data on IPFS
4. **Data Retrieval**: Fetching and decrypting data from IPFS

## 📁 File Structure

```
src/
├── encryption/
│   ├── encryption.service.ts    # AES encryption/decryption
│   └── encryption.module.ts     # Encryption module
├── ipfs/
│   ├── ipfs.service.ts         # IPFS upload/download
│   └── ipfs.module.ts          # IPFS module
└── user/
    ├── dto/
    │   └── encrypted-data.dto.ts  # Data transfer objects
    ├── user.service.ts           # Main integration logic
    ├── user.controller.ts        # API endpoints
    ├── user.module.ts           # Updated user module
    └── encryption-ipfs.example.ts # Usage examples
```

## 🔧 Installation & Setup

### 1. Install Dependencies

```bash
npm install crypto-js ipfs-http-client
```

### 2. IPFS Configuration Options

The IPFS service supports multiple configuration options:

#### Option A: Infura IPFS (Recommended for Production)

```typescript
// In src/ipfs/ipfs.service.ts
this.ipfs = create({
  host: 'ipfs.infura.io',
  port: 5001,
  protocol: 'https',
  headers: {
    authorization:
      'Basic ' +
      Buffer.from(projectId + ':' + projectSecret).toString('base64'),
  },
});
```

#### Option B: Local IPFS Node

```bash
# Install and run IPFS locally
ipfs init
ipfs daemon
```

```typescript
this.ipfs = create({ host: 'localhost', port: 5001, protocol: 'http' });
```

#### Option C: Public Gateway (Development Only)

```typescript
this.ipfs = create({ host: 'ipfs.io', port: 443, protocol: 'https' });
```

## 🚀 API Endpoints

### 1. Process User Data (Encrypt & Upload)

```http
GET /users/{userId}/process-data
```

**Response:**

```json
{
  "aesKey": "a1b2c3d4e5f6...",
  "encryptedData": "U2FsdGVkX1...",
  "ipfsHash": "QmXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXx",
  "ipfsGatewayUrl": "https://ipfs.io/ipfs/QmXxXxXx...",
  "originalDataSize": 1024,
  "encryptedDataSize": 1156,
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 2. Retrieve and Decrypt Data

```http
GET /users/retrieve-data?hash={ipfsHash}&key={aesKey}
```

**Response:**

```json
{
  "userId": "user-123",
  "personalInfo": {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "dateOfBirth": "1990-01-15",
    "phoneNumber": "+1-555-123-4567"
  },
  "medicalInfo": {
    "bloodType": "O+",
    "allergies": ["Peanuts", "Shellfish", "Latex"],
    "medications": ["Lisinopril 10mg", "Metformin 500mg"]
  }
}
```

### 3. Full Demonstration

```http
GET /users/{userId}/demo
```

Shows complete encrypt → upload → retrieve → decrypt workflow.

## 📝 Code Examples

### Basic Usage in Service

```typescript
import { EncryptionService } from '../encryption/encryption.service';
import { IpfsService } from '../ipfs/ipfs.service';

// Inject services
constructor(
  private readonly encryptionService: EncryptionService,
  private readonly ipfsService: IpfsService,
) {}

// Encrypt and upload data
async secureStoreData(data: any): Promise<{ hash: string; key: string }> {
  // Generate AES key
  const aesKey = this.encryptionService.generateAESKey();

  // Encrypt data
  const encryptedData = this.encryptionService.encryptObject(data, aesKey);

  // Upload to IPFS
  const ipfsHash = await this.ipfsService.uploadString(encryptedData);

  return { hash: ipfsHash, key: aesKey };
}

// Retrieve and decrypt data
async secureRetrieveData(hash: string, key: string): Promise<any> {
  // Download from IPFS
  const encryptedData = await this.ipfsService.getData(hash);

  // Decrypt data
  const decryptedData = this.encryptionService.decryptToObject(encryptedData, key);

  return decryptedData;
}
```

### Frontend Integration

```typescript
// Upload data
const response = await fetch('/users/user-123/process-data');
const result = await response.json();

// Store these securely (e.g., in secure storage)
const { aesKey, ipfsHash, ipfsGatewayUrl } = result;

// Later, retrieve data
const retrieveResponse = await fetch(
  `/users/retrieve-data?hash=${ipfsHash}&key=${aesKey}`,
);
const userData = await retrieveResponse.json();
```

## 🔐 Security Considerations

### 1. AES Key Management

- **Store AES keys securely** (e.g., encrypted in database, secure vault)
- **Never log or transmit keys in plain text**
- **Consider key rotation strategies**

### 2. IPFS Security

- **Data on IPFS is public** but encrypted
- **IPFS hashes are permanent** - cannot delete data
- **Pin important content** to ensure availability

### 3. Best Practices

```typescript
// ✅ Good: Store key separately from hash
const userRecord = {
  ipfsHash: 'QmXxXx...',
  // Store encrypted key or key reference
  encryptedAesKey: encrypt(aesKey, userMasterKey),
};

// ❌ Bad: Store key with data
const badRecord = {
  ipfsHash: 'QmXxXx...',
  aesKey: 'plaintext-key-123', // Never do this!
};
```

## 🧪 Testing

### Run the Example

```typescript
// In src/user/encryption-ipfs.example.ts
import { demonstrateEncryptionAndIPFS } from './encryption-ipfs.example';

// Uncomment and run
demonstrateEncryptionAndIPFS();
```

### Using cURL

```bash
# Process data
curl -X GET http://localhost:3000/users/test-user/process-data

# Retrieve data (use values from above response)
curl -X GET "http://localhost:3000/users/retrieve-data?hash=QmXxXx&key=abc123"

# Full demo
curl -X GET http://localhost:3000/users/test-user/demo
```

## 📊 Mock Data Structure

The implementation includes comprehensive mock data:

```typescript
interface MockUserDataDto {
  userId: string;
  personalInfo: {
    firstName: string;
    lastName: string;
    email: string;
    dateOfBirth: string;
    phoneNumber: string;
  };
  medicalInfo: {
    bloodType: string;
    allergies: string[];
    medications: string[];
    medicalHistory: string[];
    emergencyContact: {
      name: string;
      relationship: string;
      phone: string;
    };
  };
  preferences: {
    language: string;
    notifications: boolean;
    privacyLevel: 'public' | 'private' | 'restricted';
  };
  metadata: {
    createdAt: string;
    lastUpdated: string;
    dataVersion: string;
  };
}
```

## 🔄 Workflow Diagram

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│ Mock Data   │───▶│ AES Encrypt │───▶│ IPFS Upload │
│ Generation  │    │ with Key    │    │ & Get Hash  │
└─────────────┘    └─────────────┘    └─────────────┘
                                            │
┌─────────────┐    ┌─────────────┐    ┌─────▼─────┐
│ Decrypted   │◀───│ AES Decrypt │◀───│ IPFS      │
│ User Data   │    │ with Key    │    │ Retrieve  │
└─────────────┘    └─────────────┘    └───────────┘
```

## 🚨 Error Handling

The implementation includes comprehensive error handling:

```typescript
try {
  const result = await userService.processUserDataToIPFS(userId);
} catch (error) {
  if (error.message.includes('IPFS upload failed')) {
    // Handle IPFS connectivity issues
  } else if (error.message.includes('Encryption failed')) {
    // Handle encryption errors
  }
}
```

## 📈 Performance Tips

1. **Batch Operations**: Process multiple files together
2. **Compression**: Compress data before encryption for large payloads
3. **Caching**: Cache frequently accessed IPFS content
4. **Pinning**: Pin important content to ensure availability

## 🌐 Production Deployment

### Environment Variables

```env
# IPFS Configuration
IPFS_HOST=ipfs.infura.io
IPFS_PORT=5001
IPFS_PROTOCOL=https
INFURA_PROJECT_ID=your_project_id
INFURA_PROJECT_SECRET=your_project_secret

# Security
ENCRYPTION_MASTER_KEY=your_master_encryption_key
```

### Security Checklist

- [ ] Use environment variables for sensitive configuration
- [ ] Implement proper key management
- [ ] Set up monitoring for IPFS connectivity
- [ ] Configure rate limiting on API endpoints
- [ ] Implement proper logging (without exposing keys)
- [ ] Set up backup IPFS gateways

## 🤝 Contributing

When extending this implementation:

1. **Add new data types**: Update the DTOs in `encrypted-data.dto.ts`
2. **Custom encryption**: Extend `EncryptionService` for specific needs
3. **Different storage**: Create new services implementing similar interfaces
4. **Monitoring**: Add metrics for encryption/IPFS operations

---

## 🎉 Summary

This implementation provides a complete, production-ready solution for:

- ✅ Secure AES encryption of sensitive data
- ✅ Decentralized storage on IPFS
- ✅ Complete workflow automation
- ✅ Comprehensive error handling
- ✅ Easy-to-use API endpoints
- ✅ Extensive documentation and examples

Start with the demo endpoint to see everything in action, then integrate the individual services into your application as needed!
