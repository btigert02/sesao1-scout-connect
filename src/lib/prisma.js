import { PrismaClient } from '@prisma/client'

const prismaClientSingleton = () => {
  return new PrismaClient()
}

// Attach PrismaClient to the global object in development to prevent
// exhausting your database connection limit.
// Learn more: https://pris.ly/d/help/next-js-best-practices
globalThis.prismaGlobal = globalThis.prismaGlobal ?? prismaClientSingleton()

const prisma = globalThis.prismaGlobal

if (process.env.NODE_ENV !== 'production') globalThis.prismaGlobal = prisma

export default prisma
