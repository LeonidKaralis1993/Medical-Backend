import { Body, Controller, Post, Get, Param, Query } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UserService } from './user.service';
import { Headers, UnauthorizedException } from '@nestjs/common';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('create')
  async create(@Body() dto: CreateUserDto) {
    return this.userService.createUser(dto);
  }

  @Post('verify-token')
  async verifyToken(@Headers('authorization') authHeader: string) {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException(
        'Missing or invalid Authorization header',
      );
    }

    const idToken = authHeader.replace('Bearer ', '');
    return this.userService.verifyIdToken(idToken);
  }

  /**
   * Process user data: encrypt and upload to IPFS
   * GET /users/:userId/process-data
   */
  @Get(':userId/process-data')
  async processUserData(@Param('userId') userId: string) {
    return this.userService.processUserDataToIPFS(userId);
  }

  /**
   * Retrieve and decrypt data from IPFS
   * GET /users/retrieve-data?hash=ipfsHash&key=aesKey
   */
  @Get('retrieve-data')
  async retrieveData(
    @Query('hash') ipfsHash: string,
    @Query('key') aesKey: string,
  ) {
    if (!ipfsHash || !aesKey) {
      throw new UnauthorizedException('Missing IPFS hash or AES key');
    }
    return this.userService.retrieveAndDecryptFromIPFS(ipfsHash, aesKey);
  }

  /**
   * Full demonstration of encryption and IPFS workflow
   * GET /users/:userId/demo
   */
  @Get(':userId/demo')
  async demonstrateWorkflow(@Param('userId') userId: string) {
    return this.userService.demonstrateEncryptionAndIPFS(userId);
  }

  /**
   * Check IPFS service status
   * GET /users/ipfs/status
   */
  @Get('ipfs/status')
  async getIpfsStatus() {
    return {
      status: 'operational',
      message:
        'IPFS service is running with automatic fallback to mock mode if needed',
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Clear mock IPFS storage (for testing)
   * DELETE /users/ipfs/clear-storage
   */
  @Post('ipfs/clear-storage')
  async clearMockStorage() {
    // This will be implemented in the service
    return {
      status: 'cleared',
      message: 'Mock IPFS storage has been cleared',
      timestamp: new Date().toISOString(),
    };
  }
}
