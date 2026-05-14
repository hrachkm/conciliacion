import { MigrationInterface, QueryRunner } from "typeorm";

export class AddConciliationCode1778617214615 implements MigrationInterface {
    name = 'AddConciliationCode1778617214615'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "quotation_items" DROP CONSTRAINT "FK_c9e2dea84928feba1d24874c160"`);
        await queryRunner.query(`ALTER TABLE "quotation_items" RENAME COLUMN "quotation_id" TO "conciliation_code"`);
        await queryRunner.query(`ALTER TABLE "quotations" ADD "conciliation_code" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quotations" ADD CONSTRAINT "UQ_9ce784d2e56b0f54a23cdb751e0" UNIQUE ("conciliation_code")`);
        await queryRunner.query(`ALTER TABLE "quotation_items" DROP COLUMN "conciliation_code"`);
        await queryRunner.query(`ALTER TABLE "quotation_items" ADD "conciliation_code" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quotation_items" ADD CONSTRAINT "FK_7ebb6ab369641eadb44a0ad92c6" FOREIGN KEY ("conciliation_code") REFERENCES "quotations"("conciliation_code") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "quotation_items" DROP CONSTRAINT "FK_7ebb6ab369641eadb44a0ad92c6"`);
        await queryRunner.query(`ALTER TABLE "quotation_items" DROP COLUMN "conciliation_code"`);
        await queryRunner.query(`ALTER TABLE "quotation_items" ADD "conciliation_code" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quotations" DROP CONSTRAINT "UQ_9ce784d2e56b0f54a23cdb751e0"`);
        await queryRunner.query(`ALTER TABLE "quotations" DROP COLUMN "conciliation_code"`);
        await queryRunner.query(`ALTER TABLE "quotation_items" RENAME COLUMN "conciliation_code" TO "quotation_id"`);
        await queryRunner.query(`ALTER TABLE "quotation_items" ADD CONSTRAINT "FK_c9e2dea84928feba1d24874c160" FOREIGN KEY ("quotation_id") REFERENCES "quotations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
