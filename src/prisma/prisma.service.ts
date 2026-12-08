
import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from "@nestjs/common";

import { PrismaClient } from "@prisma/client";

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy {

  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    const maxRetries = 3;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        await this.$connect();

        this.logger.log("Connected to Neon database successfully");
        return;
      } catch (error) {
        this.logger.error(
          `Database connection attempt ${attempt}/${maxRetries} failed`
        );

        if (attempt === maxRetries) {
          throw error;
        }

        await new Promise(resolve =>
          setTimeout(resolve, attempt * 2000)
        );
      }
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
