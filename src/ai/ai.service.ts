import { Injectable, OnModuleInit, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';

@Injectable()
export class AiService implements OnModuleInit {
  private genAI: GoogleGenerativeAI;
  private model: GenerativeModel;

  constructor(private readonly configService: ConfigService) { }

  onModuleInit() {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not defined in the environment');
    }
    this.genAI = new GoogleGenerativeAI(apiKey);
    // Using gemini-3-flash-preview as it is available in this environment
    this.model = this.genAI.getGenerativeModel(
      { model: 'gemini-3-flash-preview' },
      { apiVersion: 'v1beta' }
    );
  }

  private async withRetry<T>(operation: () => Promise<T>, maxRetries = 5): Promise<T> {
    let lastError: any;
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await operation();
      } catch (error: any) {
        lastError = error;
        const status = error?.status;
        const message = error?.message || '';

        // Retry on 503 (Service Unavailable), 429 (Too Many Requests), or general fetch failures
        const isRetryable = status === 503 || status === 429 || message.includes('503') || message.includes('429') || message.includes('fetch failed');

        if (isRetryable && i < maxRetries - 1) {
          const delay = Math.pow(2, i) * 2000 + Math.random() * 1000; // Exponential backoff with jitter
          console.warn(`[AiService] Gemini API error (${status || 'retryable'}). Retrying in ${Math.round(delay)}ms... (Attempt ${i + 1} of ${maxRetries})`);
          await new Promise(resolve => setTimeout(resolve, delay));
        } else {
          break; // Stop retrying if not retryable or max retries reached
        }
      }
    }

    console.error('[AiService] Error in Gemini operation:', lastError);
    if (lastError?.status === 503 || lastError?.message?.includes('503')) {
      throw new ServiceUnavailableException('El servicio de IA está experimentando alta demanda. Por favor, inténtelo de nuevo en unos minutos.');
    }
    throw new Error('Failed to generate content with Gemini');
  }

  async generateContent(prompt: string): Promise<string> {
    return this.withRetry(async () => {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    });
  }

  async generateContentWithFiles(
    prompt: string,
    files: { buffer: Buffer; mimetype: string }[],
  ): Promise<string> {
    const fileParts = files.map((file) => ({
      inlineData: {
        data: file.buffer.toString('base64'),
        mimeType: file.mimetype,
      },
    }));

    return this.withRetry(async () => {
      const result = await this.model.generateContent([prompt, ...fileParts]);
      const response = await result.response;
      return response.text();
    });
  }

  async processConciliation(context: string, offer: string): Promise<string> {
    const prompt = `
      Actúa como un experto en conciliación de productos. 
      Tengo la siguiente solicitud de compra:
      ${context}

      Y la siguiente oferta del proveedor:
      ${offer}

      Por favor, concilia los productos y genera un informe detallado.
    `;
    return this.generateContent(prompt);
  }
}
