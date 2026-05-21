-- AlterTable
ALTER TABLE "companies" ADD COLUMN "isSelected" BOOLEAN NOT NULL DEFAULT false;

-- One selected company per owner (existing rows)
UPDATE "companies" c
SET "isSelected" = true
FROM (
  SELECT DISTINCT ON ("ownerId") "id"
  FROM "companies"
  ORDER BY "ownerId", "createdAt" ASC
) first_per_owner
WHERE c."id" = first_per_owner."id";
