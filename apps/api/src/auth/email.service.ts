import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  async sendMagicLink(email: string, magicLink: string): Promise<void> {
    this.logger.log(`Mock magic link email to ${email}: ${magicLink}`);
  }
}
