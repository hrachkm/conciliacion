import { MigrationInterface, QueryRunner } from "typeorm";

export class RemoveRequestId1778711961819 implements MigrationInterface {
    name = 'RemoveRequestId1778711961819'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "quotation_items" DROP COLUMN "request_id"`);
        await queryRunner.query(`ALTER TABLE "quotations" DROP COLUMN "request_id"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "quotations" ADD "request_id" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "quotation_items" ADD "request_id" character varying NOT NULL`);
    }

}
