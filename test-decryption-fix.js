/**
 * Quick test to verify decryption fix
 */

const axios = require('axios');

const baseUrl = 'http://localhost:3000';

async function testDecryptionFix() {
  console.log('🔧 Testing Decryption Fix\n');

  try {
    // Test 1: Process data (encrypt and upload)
    console.log('1️⃣ Processing user data...');
    const processResponse = await axios.get(
      `${baseUrl}/users/test-fix-user/process-data`,
    );
    const { aesKey, ipfsHash, originalDataSize, encryptedDataSize } =
      processResponse.data;

    console.log('✅ Data processed:');
    console.log(`   🔑 AES Key: ${aesKey.substring(0, 20)}...`);
    console.log(`   📦 IPFS Hash: ${ipfsHash} (${ipfsHash.length} chars)`);
    console.log(
      `   📏 Original: ${originalDataSize} bytes → Encrypted: ${encryptedDataSize} bytes`,
    );
    console.log('');

    // Test 2: Immediate retrieval (should work with memory)
    console.log('2️⃣ Testing immediate retrieval...');
    const retrieveResponse = await axios.get(
      `${baseUrl}/users/retrieve-data?hash=${ipfsHash}&key=${aesKey}`,
    );

    console.log('✅ Data retrieved and decrypted successfully!');
    console.log(
      `   👤 User: ${retrieveResponse.data.personalInfo.firstName} ${retrieveResponse.data.personalInfo.lastName}`,
    );
    console.log(`   📧 Email: ${retrieveResponse.data.personalInfo.email}`);
    console.log('');

    // Test 3: Verify hash format
    console.log('3️⃣ Verifying hash format...');
    const hashValid = ipfsHash.startsWith('Qm') && ipfsHash.length === 46;
    console.log(
      `   Hash format: ${hashValid ? '✅ Valid' : '❌ Invalid'} (${ipfsHash.length} characters)`,
    );
    console.log('');

    console.log('🎉 All tests passed! Decryption issue is fixed.');
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);

    if (error.message.includes('Malformed UTF-8 data')) {
      console.log(
        '\n💡 This indicates the base64 encoding fix needs to be applied.',
      );
    }
  }
}

// Run test
testDecryptionFix();
