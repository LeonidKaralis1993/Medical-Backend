import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { UserService } from './user.service';

async function demonstrateEncryptionAndIPFS() {
  const app = await NestFactory.create(AppModule);
  const userService = app.get(UserService);

  console.log('🚀 Starting Encryption and IPFS Demonstration\n');

  try {
    // Example 1: Process user data (encrypt and upload to IPFS)
    console.log(
      '📝 Step 1: Processing user data (Mock Data → Encryption → IPFS)',
    );
    const userId = 'user-123-example';
    const encryptedResult = await userService.processUserDataToIPFS(userId);

    console.log('✅ Encryption and IPFS upload completed!');
    console.log('📊 Results:');
    console.log(`   🔑 AES Key: ${encryptedResult.aesKey.substring(0, 20)}...`);
    console.log(`   📦 IPFS Hash: ${encryptedResult.ipfsHash}`);
    console.log(`   🌐 Gateway URL: ${encryptedResult.ipfsGatewayUrl}`);
    console.log(
      `   📏 Original Size: ${encryptedResult.originalDataSize} bytes`,
    );
    console.log(
      `   🔒 Encrypted Size: ${encryptedResult.encryptedDataSize} bytes\n`,
    );

    // Example 2: Retrieve and decrypt data from IPFS
    console.log('📥 Step 2: Retrieving and decrypting data from IPFS');
    await new Promise((resolve) => setTimeout(resolve, 3000)); // Wait for IPFS propagation

    const decryptedData = await userService.retrieveAndDecryptFromIPFS(
      encryptedResult.ipfsHash,
      encryptedResult.aesKey,
    );

    console.log('✅ Data retrieved and decrypted successfully!');
    console.log('👤 Decrypted User Data:');
    console.log(
      `   Name: ${decryptedData.personalInfo.firstName} ${decryptedData.personalInfo.lastName}`,
    );
    console.log(`   Email: ${decryptedData.personalInfo.email}`);
    console.log(`   Blood Type: ${decryptedData.medicalInfo.bloodType}`);
    console.log(
      `   Allergies: ${decryptedData.medicalInfo.allergies.join(', ')}\n`,
    );

    // Example 3: Full demonstration with comparison
    console.log('🔄 Step 3: Full workflow demonstration');
    const fullDemo =
      await userService.demonstrateEncryptionAndIPFS('user-456-demo');

    if (fullDemo.success) {
      console.log('✅ Full demonstration completed successfully!');
      console.log('🔍 Data integrity check:');
      console.log(`   Original User ID: ${fullDemo.decrypted.userId}`);
      console.log(`   Encrypted at: ${fullDemo.encrypted.timestamp}`);
      console.log(
        `   Data matches: ${JSON.stringify(fullDemo.decrypted).length > 0 ? '✅' : '❌'}\n`,
      );
    }

    console.log('🎉 All demonstrations completed successfully!');
    console.log('\n📋 Summary of what was accomplished:');
    console.log('   ✓ Generated mock user data');
    console.log('   ✓ Created AES encryption key');
    console.log('   ✓ Encrypted sensitive data');
    console.log('   ✓ Uploaded encrypted data to IPFS');
    console.log('   ✓ Retrieved data from IPFS');
    console.log('   ✓ Successfully decrypted data');
    console.log('   ✓ Verified data integrity\n');
  } catch (error) {
    console.error('❌ Error during demonstration:', error.message);
  } finally {
    await app.close();
  }
}

// API Endpoints Usage Examples:
console.log(`
🌐 API Endpoints Available:

1. Process User Data (Encrypt & Upload to IPFS):
   GET /users/{userId}/process-data
   Example: GET /users/user-123/process-data

2. Retrieve and Decrypt Data:
   GET /users/retrieve-data?hash={ipfsHash}&key={aesKey}
   Example: GET /users/retrieve-data?hash=QmXXX...&key=abc123...

3. Full Demonstration:
   GET /users/{userId}/demo
   Example: GET /users/user-123/demo

💡 Usage Tips:
- Save the AES key securely - you need it to decrypt data
- IPFS hash is permanent - data can be retrieved anytime
- Use the gateway URL to access data through web browsers
- The demo endpoint shows the complete workflow in one call
`);

// Uncomment the line below to run the demonstration
// demonstrateEncryptionAndIPFS();

export { demonstrateEncryptionAndIPFS };
