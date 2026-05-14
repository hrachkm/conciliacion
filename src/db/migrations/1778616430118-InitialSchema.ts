import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1778616430118 implements MigrationInterface {
    name = 'InitialSchema1778616430118'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "quotation_items" ("id" SERIAL NOT NULL, "request_id" character varying NOT NULL, "item_id" character varying NOT NULL, "description" character varying NOT NULL, "quantity" numeric(10,2) NOT NULL, "unit" character varying NOT NULL, "quotation_id" integer NOT NULL, CONSTRAINT "PK_a5ff0786836b65d12bafd0ac91e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "quotations" ("id" SERIAL NOT NULL, "request_id" character varying NOT NULL, "title" character varying NOT NULL, CONSTRAINT "PK_6c00eb8ba181f28c21ffba7ecb1" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "quotation_items" ADD CONSTRAINT "FK_c9e2dea84928feba1d24874c160" FOREIGN KEY ("quotation_id") REFERENCES "quotations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "quotation_items" DROP CONSTRAINT "FK_c9e2dea84928feba1d24874c160"`);
        await queryRunner.query(`DROP TABLE "quotations"`);
        await queryRunner.query(`DROP TABLE "quotation_items"`);
    }

}
