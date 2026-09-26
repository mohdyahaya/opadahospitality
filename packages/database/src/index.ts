import { PrismaClient, ReservationStatus, StayStatus } from "@prisma/client";

export const prisma = new PrismaClient();

export {
  ReservationStatus,
  StayStatus,
};