import type { ExtractInvoiceDataOutput as GenAIOutput } from '@/ai/flows/extract-invoice-data';

export type ExtractInvoiceDataOutput = GenAIOutput;
export type LineItem = GenAIOutput['lineItems'][0];
