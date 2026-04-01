import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GptModule } from './gpt/gpt.module';
import { ContentModule } from './content/content.module';
import { History } from './gpt/entities/history.entity';
import { UploadedContent } from './content/entities/uploaded-content.entity';

const buildDatabaseConfig = (): TypeOrmModuleOptions => {
  const sslEnabled = process.env.DB_SSL !== 'false';

  const baseConfig: TypeOrmModuleOptions = {
    type: 'postgres',
    entities: [History, UploadedContent],
    synchronize: false,
    logging: ['error'],
    ssl: sslEnabled ? { rejectUnauthorized: false } : false,
    extra: sslEnabled
      ? {
          ssl: {
            rejectUnauthorized: false,
          },
        }
      : undefined,
  };

  if (process.env.DATABASE_URL) {
    return {
      ...baseConfig,
      url: process.env.DATABASE_URL,
    };
  }

  return {
    ...baseConfig,
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT ?? '5432', 10),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
  };
};

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot(buildDatabaseConfig()),
    GptModule,
    ContentModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
