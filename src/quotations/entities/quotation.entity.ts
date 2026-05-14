import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { QuotationItem } from './quotation-item.entity';

@Entity('quotations')
export class Quotation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ name: 'conciliation_code', unique: true })
  conciliationCode: string;

  @OneToMany(() => QuotationItem, (item) => item.quotation, { cascade: true })
  items: QuotationItem[];
}
