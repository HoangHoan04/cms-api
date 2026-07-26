import { ApiBearerAuth, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { DefController } from '~/core/decorator';
import { AuthPlayerService } from '../service/auth-player.service';

@ApiBearerAuth()
@ApiSecurity('tokenid')
@ApiTags('Player - Auth')
@DefController('auth')
export class AuthPlayerController {
  constructor(private readonly service: AuthPlayerService) {}
}
