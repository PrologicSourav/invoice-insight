'use server';

/**
 * @fileOverview An invoice data extraction AI agent.
 *
 * - extractInvoiceData - A function that handles the invoice data extraction process.
 * - ExtractInvoiceDataInput - The input type for the extractInvoiceData function.
 * - ExtractInvoiceDataOutput - The return type for the extractInvoiceData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractInvoiceDataInputSchema = z.object({
  invoiceDataUri: z
    .string()
    .describe(
      "An invoice document, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  supplierCity: z.string().describe("The supplier's city."),
  supplierCountry: z.string().describe("The supplier's country."),
});
export type ExtractInvoiceDataInput = z.infer<typeof ExtractInvoiceDataInputSchema>;

const ExtractInvoiceDataOutputSchema = z.object({
  invoiceNumber: z.string().describe('The invoice number.'),
  invoiceDate: z.string().describe('The invoice date.'),
  vendorName: z.string().describe('The vendor name.'),
  vendorAddress: z.string().describe('The vendor address.'),
  vendorCity: z.string().describe('The vendor city.'),
  vendorGstinNumber: z.string().describe('The vendor GSTIN number.'),
  invoiceTotalWithoutGstTax: z
    .string()
    .describe('The invoice total without GST/Tax.'),
  invoiceGrossAmount: z.string().describe('The invoice gross amount.'),
  lineItems: z.array(
    z.object({
      serialNumber: z.string().describe('The serial number of the item.'),
      itemDescription: z.string().describe('The description of the item.'),
      unit: z.string().describe('The unit of the item.'),
      rate: z.string().describe('The rate of the item.'),
      quantity: z.string().describe('The quantity of the item.'),
      netAmount: z.string().describe('The net amount of the item.'),
      taxDetails: z.array(
        z.object({
          type: z.string().describe('The type of tax.'),
          rate: z.string().describe('The rate of tax.'),
          amount: z.string().describe('The amount of tax.'),
        })
      ),
      discountAmount: z.string().describe('The discount amount for the item.'),
      totalAmount: z.string().describe('The total amount for the item.'),
      hsnSacCode: z.string().describe('The HSN/SAC code of the item.'),
    })
  ),
});
export type ExtractInvoiceDataOutput = z.infer<typeof ExtractInvoiceDataOutputSchema>;

export async function extractInvoiceData(
  input: ExtractInvoiceDataInput
): Promise<ExtractInvoiceDataOutput> {
  return extractInvoiceDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractInvoiceDataPrompt',
  input: {schema: ExtractInvoiceDataInputSchema},
  output: {schema: ExtractInvoiceDataOutputSchema},
  prompt: `You are an expert financial assistant specializing in extracting data from invoices.

You will receive an invoice document, the supplier's city, and the supplier's country.

Based on this information, extract the invoice details and format them as requested in the output schema.
Consider the geo location of the supplier's city and country while extracting the tax structure and other information.

Invoice Document: {{media url=invoiceDataUri}}
Supplier City: {{{supplierCity}}}
Supplier Country: {{{supplierCountry}}}
`,
});

const extractInvoiceDataFlow = ai.defineFlow(
  {
    name: 'extractInvoiceDataFlow',
    inputSchema: ExtractInvoiceDataInputSchema,
    outputSchema: ExtractInvoiceDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
