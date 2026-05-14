import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Quotation } from './quotation.entity';

@Entity('quotation_items')
export class QuotationItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  description: string;

  @Column('decimal', { precision: 10, scale: 2 })
  quantity: number;

  @Column()
  unit: string;

  @Column({ name: 'conciliation_code' })
  conciliationCode: string;

  @ManyToOne(() => Quotation, (quotation) => quotation.items)
  @JoinColumn({ name: 'conciliation_code', referencedColumnName: 'conciliationCode' })
  quotation: Quotation;
}
