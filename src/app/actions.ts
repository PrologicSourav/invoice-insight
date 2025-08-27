'use server';

import { extractInvoiceData } from '@/ai/flows/extract-invoice-data';
import type { ExtractInvoiceDataOutput } from '@/lib/types';
import { z } from 'zod';

const formSchema = z.object({
  supplierCity: z.string().min(1, { message: "Supplier city is required." }),
  supplierCountry: z.string().min(1, { message: "Supplier country is required." }),
  invoice: z.instanceof(File).refine((file) => file.size > 0, "An invoice file is required."),
});

const fileToDataUri = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64 = buffer.toString('base64');
    return `data:${file.type};base64,${base64}`;
}

export async function handleInvoiceUpload(formData: FormData): Promise<{
    data: ExtractInvoiceDataOutput | null;
    error: string | null;
}> {
  const rawFormData = {
    supplierCity: formData.get('supplierCity'),
    supplierCountry: formData.get('supplierCountry'),
    invoice: formData.get('invoice'),
  };

  const validatedFields = formSchema.safeParse(rawFormData);
  
  if (!validatedFields.success) {
    const firstError = Object.values(validatedFields.error.flatten().fieldErrors)[0]?.[0];
    return {
      data: null,
      error: firstError || "Invalid form data. Please check your inputs.",
    };
  }

  const { invoice, supplierCity, supplierCountry } = validatedFields.data;

  try {
    const invoiceDataUri = await fileToDataUri(invoice);

    const result = await extractInvoiceData({
      invoiceDataUri,
      supplierCity,
      supplierCountry,
    });
    
    return { data: result, error: null };
  } catch (e) {
    console.error("AI data extraction failed:", e);
    const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
    return { data: null, error: `Failed to extract invoice data. Please ensure the document is clear and try again.` };
  }
}
