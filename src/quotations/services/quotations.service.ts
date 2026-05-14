import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PDFParse } from 'pdf-parse';
import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';
import { Quotation } from '../entities/quotation.entity';
import { QuotationItem } from '../entities/quotation-item.entity';
import { AiService } from '../../ai/ai.service';

@Injectable()
export class QuotationsService {
  constructor(
    @InjectRepository(Quotation)
    private readonly quotationRepository: Repository<Quotation>,
    @InjectRepository(QuotationItem)
    private readonly quotationItemRepository: Repository<QuotationItem>,
    private readonly aiService: AiService,
  ) { }

  async processConciliation(file: Express.Multer.File, requestId: string): Promise<any> {
    // 1. Get quotation from DB and save it to a JSON file
    const quotationPath = await this.generateQuotationJsonFile(requestId);

    // 2. Convert the offer file to CSV and perform conciliation via AI
    const conciliationResult = await this.generateConciliationReport(file, quotationPath);

    // 3. Return the full conciliation result to the client
    return conciliationResult;
  }

  /**
   * Obtiene la cotización de la base de datos y la exporta a un archivo JSON local.
   * Se utiliza JSON para proporcionar a la IA un contexto estructurado y nativo.
   */
  private async generateQuotationJsonFile(requestId: string): Promise<string> {
    const dbQuotation = await this.quotationRepository.findOne({
      where: { conciliationCode: requestId },
      relations: ['items'],
    });

    if (!dbQuotation) {
      throw new BadRequestException(`No se encontró la solicitud con ID: ${requestId}`);
    }

    const assetsDir = path.join(process.cwd(), 'assets');
    if (!fs.existsSync(assetsDir)) {
      fs.mkdirSync(assetsDir, { recursive: true });
    }

    const quotationPath = path.join(assetsDir, 'quotation.json');
    const jsonContent = JSON.stringify(dbQuotation, null, 2);
    fs.writeFileSync(quotationPath, jsonContent);

    return quotationPath;
  }

  /**
   * Convierte archivos PDF o XLSX a formato CSV.
   * La conversión a texto plano (CSV) es crítica para que la IA pueda procesar 
   * tablas de datos con alta precisión sin el ruido de formatos binarios.
   */
  private async convertFileToCsv(file: Express.Multer.File): Promise<{ buffer: Buffer; mimetype: string }> {
    let buffer = file.buffer;
    let mimetype = file.mimetype;

    // Convert PDF to CSV format if needed
    if (file.originalname.endsWith('.pdf')) {
      const parser = new PDFParse({ data: new Uint8Array(file.buffer) });
      const textResult = await parser.getText();
      // Basic conversion of PDF text lines to CSV by replacing multiple spaces with commas
      const lines = textResult.text.split('\n');
      const csvLines = lines
        .map(line => line.trim())
        .filter(line => line.length > 0)
        .map(line => line.replace(/\s{2,}/g, ',')); // Replace multiple spaces with a single comma
      const csvContent = csvLines.join('\n');
      buffer = Buffer.from(csvContent);
      mimetype = 'text/csv';
      await parser.destroy();
    }

    // Excel still benefits from local CSV conversion for better accuracy in LLMs
    if (file.originalname.endsWith('.xlsx')) {
      const workbook = XLSX.read(file.buffer, { type: 'buffer' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const csvContent = XLSX.utils.sheet_to_csv(worksheet);
      buffer = Buffer.from(csvContent);
      mimetype = 'text/csv';
    }

    return { buffer, mimetype };
  }

  private buildPrompt(): string {
    const today = new Date().toISOString().split('T')[0];
    return `
      Actúa como un experto en conciliación de adquisiciones. Hoy es ${today}.
      Tu tarea es analizar una oferta de proveedor (archivo CSV adjunto) y conciliarla contra una solicitud de compra interna (archivo JSON adjunto).

      INSTRUCCIONES:
      1. Del CSV de la oferta, extrae: Proveedor, y elabora un resumen claro, conciso y entendible de los ítems que ofrece el proveedor (para evitar una lista extensa).
      2. Del JSON de la solicitud, identifica los ítems solicitados (item_id, description, quantity).
      3. Realiza la conciliación asignando una de las siguientes relaciones ("relacion"):
        - "match": Coincidencia exacta o muy clara.
        - "semantic_match": Equivalente técnico o misma necesidad con distinto vocabulario.
        - "partial_quantity": Coincidencia pero con cantidad ofertada distinta a la pedida.
        - "partial_quantity+semantic_match": Equivalente técnico y además difiere la cantidad.
        - "missing_from_offer": Ítem solicitado que no fue cotizado (faltante).
        - "extra": Ítem cotizado que no estaba en la solicitud (sobrante).
      4. IMPORTANTE: Es OBLIGATORIO incluir TODOS los ítems de la solicitud y de la oferta en "tablaConciliada". Si hay 220 ítems que coinciden, debes listar los 220 elementos exhaustivamente en el JSON. NO resumas, NO agrupes, NO omitas elementos ni uses puntos suspensivos.

      RESPONDE ESTRICTAMENTE CON EL SIGUIENTE JSON (sin texto adicional):
      {
        "datosExtraidos": {
          "fecha": "${today} formato dd-mm-yyyy",
          "proveedor": "Nombre del proveedor",
          "resumenItemsOferta": "Texto claro, conciso y entendible resumiendo cuáles son los ítems que ofrece el proveedor, agrupando por categorías o tipos si es necesario, para evitar una lista extensa."
        },
        "tablaConciliada": [
          {
            "itemPedido": "item_id de la solicitud (numérico) o null si es extra",
            "descripcionSolicitada": "Descripción del ítem solicitado o null si es extra",
            "cantidadPedida": 0,
            "lineaOferta": "Número de línea en el CSV o null si es missing",
            "codigoProveedor": "Código del ítem en la oferta o null",
            "descripcionOfertada": "Descripción del ítem ofertado o null",
            "cantidadOfertada": 0,
            "relacion": "match | partial_quantity | semantic_match | partial_quantity+semantic_match | missing_from_offer | extra",
            "explicacion": "Motivo breve de la decisión"
          }
        ],
        "metricas": {
          "itemsSolicitadosCubiertos": 0,
          "itemsSolicitadosFaltantes": 0,
          "itemsSobrantesEnOferta": 0
        },
        "resumenMarkdown": "Síntesis clara en Markdown para un comprador con el resultado general de la conciliación",
        "trazabilidad": "Explicación detallada de qué extrajo el sistema y por qué tomó cada decisión relevante"
      }
    `;
  }

  private async generateConciliationReport(file: Express.Multer.File, quotationPath: string): Promise<any> {
    const { buffer, mimetype } = await this.convertFileToCsv(file);

    // Read the requested quotation JSON from the file path
    const requestedJson = fs.readFileSync(quotationPath, 'utf-8');

    const prompt = this.buildPrompt();

    const responseText = await this.aiService.generateContentWithFiles(
      prompt,
      [
        { buffer: buffer, mimetype: mimetype },
        { buffer: Buffer.from(requestedJson), mimetype: 'application/json' }
      ]
    );

    try {
      const cleanedJson = responseText.replace(/```json|```/g, '').trim();
      const result = JSON.parse(cleanedJson);

      // Save the full conciliation result to assets for audit/traceability
      const assetsDir = path.join(process.cwd(), 'assets');
      fs.writeFileSync(
        path.join(assetsDir, 'conciliation_result.json'),
        JSON.stringify(result, null, 2),
      );

      return result;
    } catch (error) {
      console.error('Error parseando respuesta de IA:', responseText);
      throw new BadRequestException('La IA no devolvió un formato válido.');
    }
  }
}
