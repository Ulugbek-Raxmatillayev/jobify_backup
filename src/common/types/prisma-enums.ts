// Prisma Enum Types
// These match the enums defined in prisma/schema.prisma

export enum UserRole {
  USER = 'USER',
  WORKER = 'WORKER',
  ADMIN = 'ADMIN',
}

export enum WorkerProfession {
  LAWYER = 'LAWYER',
  DEVELOPER = 'DEVELOPER',
  DESIGNER = 'DESIGNER',
  SMM = 'SMM',
}

export enum RequestStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

