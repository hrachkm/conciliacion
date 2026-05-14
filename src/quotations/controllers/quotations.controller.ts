import { Controller, Post, UploadedFile, UseInterceptors, BadRequestException, Body } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { QuotationsService } from '../services/quotations.service';

@Controller('quotation')
export class QuotationsController {
  constructor(private readonly quotationsService: QuotationsService) { }

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  /**
   * Recibe el archivo de la oferta y el ID de la solicitud para iniciar el proceso de conciliación.
   * Valida que el archivo sea un formato permitido y delega el procesamiento al servicio.
   */
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body('requestId') requestId: string
  ) {
    if (!file) {
      throw new BadRequestException('No se ha subido ningún archivo');
    }

    if (!requestId) {
      throw new BadRequestException('El requestId es obligatorio');
    }

    if (!file.originalname.match(/\.(pdf|xlsx)$/)) {
      throw new BadRequestException('Solo se permiten archivos .pdf o .xlsx');
    }

    return await this.quotationsService.processConciliation(file, requestId);
  }
}
