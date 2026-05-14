import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Quotation } from '../quotations/entities/quotation.entity';
import { QuotationItem } from '../quotations/entities/quotation-item.entity';
import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'csv-parse/sync';

@Injectable()
export class SeederService {
  private readonly logger = new Logger(SeederService.name);

  constructor(
    @InjectRepository(Quotation)
    private readonly quotationRepository: Repository<Quotation>,
    @InjectRepository(QuotationItem)
    private readonly quotationItemRepository: Repository<QuotationItem>,
  ) {}

  async seed() {
    const folders = ['simple', 'complex'];
    const results = [];

    for (const folder of folders) {
      this.logger.log(`Seeding folder: ${folder}`);
      const basePath = path.join(process.cwd(), 'documents', 'conciliations', folder);
      
      try {
        // 1. Process Quotations
        const quotationsFile = path.join(basePath, 'purchase_requests.csv');
        const quotationsData = this.readCSV(quotationsFile);
        await this.saveQuotations(quotationsData);

        // 2. Process Items
        const itemsFile = path.join(basePath, 'purchase_request_items.csv');
        const itemsData = this.readCSV(itemsFile);
        await this.saveQuotationItems(itemsData);

        results.push({ folder, status: 'success' });
      } catch (error) {
        this.logger.error(`Error seeding folder ${folder}: ${error.message}`);
        results.push({ folder, status: 'error', message: error.message });
      }
    }

    return { message: 'Seeding process finished', details: results };
  }

  private readCSV(filePath: string) {
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    return parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });
  }

  private async saveQuotations(data: any[]) {
    for (const item of data) {
      if (!item.request_id) continue;

      const existing = await this.quotationRepository.findOne({ 
        where: { conciliationCode: item.request_id } 
      });

      if (!existing) {
        const quotation = this.quotationRepository.create({
          title: item.title,
          conciliationCode: item.request_id,
        });
        await this.quotationRepository.save(quotation);
      }
    }
  }

  private async saveQuotationItems(data: any[]) {
    for (const item of data) {
      if (!item.request_id || !item.item_id) continue;

      const existing = await this.quotationItemRepository.findOne({ 
        where: { 
          conciliationCode: item.request_id,
          description: item.description 
        } 
      });

      if (!existing) {
        const quotationItem = this.quotationItemRepository.create({
          description: item.description,
          quantity: parseFloat(item.quantity) || 0,
          unit: item.unit,
          conciliationCode: item.request_id,
        });
        await this.quotationItemRepository.save(quotationItem);
      }
    }
  }
}
