// Type declaration for Prisma Client
// This file helps TypeScript recognize PrismaClient until TS server refreshes
declare module '@prisma/client' {
  export class PrismaClient {
    $connect(): Promise<void>;
    $disconnect(): Promise<void>;
    [key: string]: any;
  }
}

