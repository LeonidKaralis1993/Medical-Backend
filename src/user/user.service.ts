import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { EncryptedDataDto, MockUserDataDto } from './dto/encrypted-data.dto';
import { FirebaseService } from '../firebase/firebase.service';
import { EncryptionService } from '../encryption/encryption.service';
import { IpfsService } from '../ipfs/ipfs.service';

import { createLogger } from 'src/midnight/logger-utils';
import { TestnetRemoteConfig } from 'src/midnight/config';
import { generateNFTId } from 'src/midnight/index';
import { generateRoleBasedNFT } from 'src/midnight/index';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(
    private readonly firebase: FirebaseService,
    private readonly encryptionService: EncryptionService,
    private readonly ipfsService: IpfsService,
  ) {}

  async createUser(dto: CreateUserDto) {
    // Create Firebase Auth user
    const userRecord = await this.firebase.getAuth().createUser({
      email: dto.email,
      password: dto.password,
    });

    const config = new TestnetRemoteConfig();
    const logger = await createLogger(config.logDir);

    const userNFTId = await generateNFTId(
      config,
      logger,
      process.env.CONTRACT_ADDRESS as string,
      process.env.PRIVATE_KEY as string,
      dto.firstName,
      dto.lastName,
      dto.email,
    );

    logger.info(`User NFT ID: ${userNFTId}`);

    // const roleBasedNFT = await generateRoleBasedNFT(
    //   config,
    //   logger,
    //   process.env.CONTRACT_ADDRESS as string,
    //   process.env.PRIVATE_KEY as string,
    //   userNFTId,
    //   userRecord.uid,
    //   'user wallet address',
    //   'user',
    //   '2025-01-01',
    // );

    await this.firebase
      .getFirestore()
      .collection('users')
      .doc(userRecord.uid)
      .set({
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        uid: userRecord.uid,
        createdAt: new Date().toISOString(),
      });

    return { uid: userRecord.uid, email: dto.email };
  }

  async loginUser(email: string, password: string) {
    try {
      const userCredential = await this.firebase
        .getAuth()
        .getUserByEmail(email);

      return { uid: userCredential.uid, email: userCredential.email };
    } catch (error) {
      throw new UnauthorizedException('Invalid credentials');
    }
  }

  async verifyIdToken(idToken: string) {
    try {
      const decodedToken = await this.firebase.getAuth().verifyIdToken(idToken);
      return { uid: decodedToken.uid };
    } catch (error) {
      throw new UnauthorizedException('Invalid ID token');
    }
  }

  /**
   * Generate mock user data for testing encryption and IPFS upload
   */
  private generateMockUserData(userId: string): MockUserDataDto {
    return {
      userId,
      personalInfo: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        dateOfBirth: '1990-01-15',
        phoneNumber: '+1-555-123-4567',
      },
      medicalInfo: {
        bloodType: 'O+',
        allergies: ['Peanuts', 'Shellfish', 'Latex'],
        medications: ['Lisinopril 10mg', 'Metformin 500mg'],
        medicalHistory: [
          'Hypertension diagnosed 2020',
          'Type 2 Diabetes diagnosed 2019',
          'Appendectomy 2015',
        ],
        emergencyContact: {
          name: 'Jane Doe',
          relationship: 'Spouse',
          phone: '+1-555-987-6543',
        },
      },
      preferences: {
        language: 'en',
        notifications: true,
        privacyLevel: 'private',
      },
      metadata: {
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
        dataVersion: '1.0.0',
      },
    };
  }

  /**
   * Process user data: encrypt and upload to IPFS
   */
  async processUserDataToIPFS(userId: string): Promise<EncryptedDataDto> {
    try {
      this.logger.log(`Processing user data for user: ${userId}`);

      // Step 1: Generate mock data
      const mockData = this.generateMockUserData(userId);
      this.logger.log('Mock data generated successfully');

      // Step 2: Generate AES key
      const aesKey = this.encryptionService.generateAESKey();
      this.logger.log('AES key generated successfully');

      // Step 3: Encrypt the data
      const encryptedData = this.encryptionService.encryptObject(
        mockData,
        aesKey,
      );
      this.logger.log('Data encrypted successfully');

      // Step 4: Upload encrypted data to IPFS
      const ipfsHash = await this.ipfsService.uploadString(encryptedData);
      this.logger.log(`Data uploaded to IPFS with hash: ${ipfsHash}`);

      // Step 5: Generate IPFS gateway URL
      const ipfsGatewayUrl = this.ipfsService.getGatewayUrl(ipfsHash);

      // Step 6: Create response object
      const originalDataSize = JSON.stringify(mockData).length;
      const encryptedDataSize = encryptedData.length;

      const result: EncryptedDataDto = {
        aesKey,
        encryptedData,
        ipfsHash,
        ipfsGatewayUrl,
        originalDataSize,
        encryptedDataSize,
        timestamp: new Date().toISOString(),
      };

      this.logger.log('Data processing completed successfully');
      return result;
    } catch (error) {
      this.logger.error(`Failed to process user data: ${error.message}`);
      throw new Error(`Data processing failed: ${error.message}`);
    }
  }

  /**
   * Retrieve and decrypt data from IPFS
   */
  async retrieveAndDecryptFromIPFS(
    ipfsHash: string,
    aesKey: string,
  ): Promise<MockUserDataDto> {
    try {
      this.logger.log(`Retrieving data from IPFS with hash: ${ipfsHash}`);

      // Step 1: Retrieve encrypted data from IPFS
      const encryptedData = await this.ipfsService.getData(ipfsHash);
      this.logger.log('Encrypted data retrieved from IPFS');

      // Step 2: Decrypt the data
      const decryptedData = this.encryptionService.decryptToObject(
        encryptedData,
        aesKey,
      );
      this.logger.log('Data decrypted successfully');

      return decryptedData as MockUserDataDto;
    } catch (error) {
      this.logger.error(
        `Failed to retrieve and decrypt data: ${error.message}`,
      );
      throw new Error(`Data retrieval failed: ${error.message}`);
    }
  }

  /**
   * Demo method to show the complete flow
   */
  async demonstrateEncryptionAndIPFS(userId: string): Promise<{
    encrypted: EncryptedDataDto;
    decrypted: MockUserDataDto;
    success: boolean;
  }> {
    try {
      this.logger.log(
        `Starting encryption and IPFS demonstration for user: ${userId}`,
      );

      // Process data (encrypt and upload to IPFS)
      const encryptedResult = await this.processUserDataToIPFS(userId);

      // Wait a moment for IPFS propagation
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Retrieve and decrypt data
      const decryptedResult = await this.retrieveAndDecryptFromIPFS(
        encryptedResult.ipfsHash,
        encryptedResult.aesKey,
      );

      this.logger.log('Demonstration completed successfully');

      return {
        encrypted: encryptedResult,
        decrypted: decryptedResult,
        success: true,
      };
    } catch (error) {
      this.logger.error(`Demonstration failed: ${error.message}`);
      throw new Error(`Demonstration failed: ${error.message}`);
    }
  }
}
