import { Module, Global } from '@nestjs/common';
import * as mysql from 'mysql2/promise';
import { DatabaseService, DATABASE_POOL } from './database.service';
export { DATABASE_POOL };

@Global()
@Module({
  providers: [
    {
      provide: DATABASE_POOL,
      useFactory: () => {
        const dbUrl = process.env.DATABASE_URL || 'mysql://root:password@localhost:3306/auto_adviser';
        return mysql.createPool({
          uri: dbUrl,
          waitForConnections: true,
          connectionLimit: 10,
          queueLimit: 0,
        });
      },
    },
    DatabaseService,
  ],
  exports: [DATABASE_POOL, DatabaseService],
})
export class DatabaseModule { }
