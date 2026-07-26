import { MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ChildModule } from '~/core/decorator';
import { TypeOrmExModule } from '~/typeorm';
import { FirebaseService } from './firebase.service';

@ChildModule({
  providers: [FirebaseService],
  exports: [FirebaseService],
  controllers: [],
  imports: [TypeOrmExModule.forCustomRepository([])],
})
export class FirebaseModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {}
}
