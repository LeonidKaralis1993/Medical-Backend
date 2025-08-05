import { Module } from '@nestjs/common';
import { IpfsService } from './ipfs.service';
import { MockIpfsService } from './mock-ipfs.service';

@Module({
  providers: [IpfsService, MockIpfsService],
  exports: [IpfsService],
})
export class IpfsModule {}
