-- AlterTable
ALTER TABLE "UserLevel" ADD COLUMN     "hints" INTEGER DEFAULT 0,
ADD COLUMN     "moves" INTEGER DEFAULT 0,
ADD COLUMN     "type" TEXT;
