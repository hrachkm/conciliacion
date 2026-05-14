import { MigrationInterface, QueryRunner } from "typeorm";

export class RemoveItemId1778712213135 implements MigrationInterface {
    name = 'RemoveItemId1778712213135'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "quotation_items" DROP COLUMN "item_id"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "quotation_items" ADD "item_id" character varying NOT NULL`);
    }

}
