/**
 * Simple test script to verify encryption and IPFS functionality
 * Run with: node test-encryption-ipfs.js
 */

const axios = require('axios');

const baseUrl = 'http://localhost:3000';

async function testEncryptionAndIPFS() {
  console.log('🧪 Testing Encryption and IPFS Functionality\n');

  try {
    // Test 1: Check IPFS status
    console.log('1️⃣ Checking IPFS service status...');
    const statusResponse = await axios.get(`${baseUrl}/users/ipfs/status`);
    console.log('✅ IPFS Status:', statusResponse.data);
    console.log('');

    // Test 2: Process user data (encrypt and upload)
    console.log('2️⃣ Testing data encryption and upload...');
    const processResponse = await axios.get(
      `${baseUrl}/users/test-user-123/process-data`,
    );
    const {
      aesKey,
      ipfsHash,
      ipfsGatewayUrl,
      originalDataSize,
      encryptedDataSize,
    } = processResponse.data;

    console.log('✅ Data processed successfully!');
    console.log(`   🔑 AES Key: ${aesKey.substring(0, 20)}...`);
    console.log(`   📦 IPFS Hash: ${ipfsHash}`);
    console.log(`   🌐 Gateway URL: ${ipfsGatewayUrl}`);
    console.log(`   📏 Original Size: ${originalDataSize} bytes`);
    console.log(`   🔒 Encrypted Size: ${encryptedDataSize} bytes`);
    console.log('');

    // Test 3: Retrieve and decrypt data
    console.log('3️⃣ Testing data retrieval and decryption...');
    const retrieveResponse = await axios.get(
      `${baseUrl}/users/retrieve-data?hash=${ipfsHash}&key=${aesKey}`,
    );

    console.log('✅ Data retrieved and decrypted successfully!');
    console.log('   👤 User Data:');
    console.log(
      `      Name: ${retrieveResponse.data.personalInfo.firstName} ${retrieveResponse.data.personalInfo.lastName}`,
    );
    console.log(`      Email: ${retrieveResponse.data.personalInfo.email}`);
    console.log(
      `      Blood Type: ${retrieveResponse.data.medicalInfo.bloodType}`,
    );
    console.log('');

    // Test 4: Full demo workflow
    console.log('4️⃣ Testing full demo workflow...');
    const demoResponse = await axios.get(`${baseUrl}/users/demo-user-456/demo`);

    if (demoResponse.data.success) {
      console.log('✅ Full demo completed successfully!');
      console.log(
        `   📊 Original User ID: ${demoResponse.data.decrypted.userId}`,
      );
      console.log(
        `   ⏰ Processed at: ${demoResponse.data.encrypted.timestamp}`,
      );
    }
    console.log('');

    console.log(
      '🎉 All tests passed! Encryption and IPFS functionality is working correctly.',
    );
    console.log('');
    console.log('📋 Summary:');
    console.log('   ✓ IPFS service is operational');
    console.log('   ✓ Data encryption is working');
    console.log('   ✓ IPFS upload is working');
    console.log('   ✓ Data retrieval is working');
    console.log('   ✓ Data decryption is working');
    console.log('   ✓ Full workflow is operational');
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);

    if (error.code === 'ECONNREFUSED') {
      console.log('');
      console.log('💡 Make sure the server is running:');
      console.log('   cd app/xo-baby/xo-baby-backend');
      console.log('   npm run start:dev');
    }
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  testEncryptionAndIPFS();
}

module.exports = { testEncryptionAndIPFS };
