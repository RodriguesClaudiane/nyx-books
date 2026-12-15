import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { BooksModule } from './books/books.module';
import { HealthModule } from './health/health.module';
import { LoansModule } from './loans/loans.module';
import { MetricsModule } from './metrics/metrics.module';
import { ReportsModule } from './reports/reports.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true }),
    SequelizeModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        dialect: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: Number(config.get('DB_PORT', 5432)),
        username: config.get<string>('DB_USER', 'nyxbook'),
        password: config.get<string>('DB_PASSWORD', 'nyxbook'),
        database: config.get<string>('DB_NAME', 'nyxbook'),
        autoLoadModels: true,
        // O schema é controlado pelas migrations (npm run db:migrate).
        synchronize: false,
        logging: config.get('DB_LOGGING') === 'true' ? console.log : false,
        retryAttempts: 10,
        retryDelay: 3000,
      }),
    }),
    BooksModule,
    LoansModule,
    ReportsModule,
    HealthModule,
    MetricsModule,
  ],
})
export class AppModule {}
