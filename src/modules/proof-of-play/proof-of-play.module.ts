import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ProofOfPlayRepository } from '~/repositories';
import { TypeOrmExModule } from '../../typeorm';
import { ProofOfPlayController } from './proof-of-play.controller';
import { ProofOfPlayService } from './proof-of-play.service';

@Module({
  imports: [TypeOrmExModule.forCustomRepository([ProofOfPlayRepository])],
  controllers: [ProofOfPlayController],
  providers: [ProofOfPlayService],
  exports: [ProofOfPlayService],
})
export class ProofOfPlayModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {}
}
