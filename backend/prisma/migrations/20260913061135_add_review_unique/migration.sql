/*
  Warnings:

  - A unique constraint covering the columns `[appointmentId]` on the table `Review` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `review` ADD COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX `Review_appointmentId_key` ON `Review`(`appointmentId`);
