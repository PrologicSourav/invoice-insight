'use client';

import { useState } from 'react';
import { Download, FileText, Loader2, UploadCloud } from 'lucide-react';
import { handleInvoiceUpload } from '@/app/actions';
import type { ExtractInvoiceDataOutput } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [invoiceData, setInvoiceData] = useState<ExtractInvoiceDataOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFileName(file.name);
    } else {
      setFileName('');
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    setInvoiceData(null);

    const formData = new FormData(event.currentTarget);
    const result = await handleInvoiceUpload(formData);

    if (result.error) {
      setError(result.error);
      toast({
        title: 'Extraction Failed',
        description: result.error,
        variant: 'destructive',
      });
    } else if (result.data) {
      setInvoiceData(result.data);
       toast({
        title: 'Extraction Successful',
        description: 'Invoice data has been processed.',
      });
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="container mx-auto px-4 py-8 md:py-12">
        <div className="mx-auto max-w-3xl text-center">
          <FileText className="mx-auto h-12 w-12 text-primary" />
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl font-headline">
            Invoice Insights
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Upload your invoice document to automatically extract and structure the data using AI. Provide the supplier's location for accurate tax analysis.
          </p>
        </div>

        <Card className="mx-auto mt-10 max-w-3xl shadow-lg">
          <form onSubmit={handleSubmit}>
            <CardHeader>
              <CardTitle>Upload Invoice</CardTitle>
              <CardDescription>Select an invoice file (PDF or image) and enter the supplier's location.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="supplierCity">Supplier City</Label>
                  <Input id="supplierCity" name="supplierCity" placeholder="e.g., Mumbai" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="supplierCountry">Supplier Country</Label>
                  <Input id="supplierCountry" name="supplierCountry" placeholder="e.g., India" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="invoice">Invoice Document</Label>
                <Label htmlFor="invoice" className="relative flex w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-card hover:bg-muted/50 transition-colors p-6">
                  <UploadCloud className="h-10 w-10 text-muted-foreground" />
                  <span className="mt-2 text-sm font-medium text-foreground">
                    {fileName || 'Click to upload or drag and drop'}
                  </span>
                  <p className="text-xs text-muted-foreground">PDF, PNG, JPG supported</p>
                  <Input id="invoice" name="invoice" type="file" className="sr-only" onChange={handleFileChange} accept="application/pdf,image/png,image/jpeg" required />
                </Label>
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Extracting Data...
                  </>
                ) : (
                  'Extract Data'
                )}
              </Button>
            </CardFooter>
          </form>
        </Card>
        
        <div className="mx-auto mt-10 max-w-6xl">
          {isLoading && <LoadingSkeleton />}
          {error && !isLoading && (
            <Alert variant="destructive" className="mx-auto max-w-3xl">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {invoiceData && !isLoading && <InvoiceDisplay data={invoiceData} />}
        </div>
      </main>
    </div>
  );
}

const InvoiceDisplay = ({ data }: { data: ExtractInvoiceDataOutput }) => {
  const handleDownloadJson = () => {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${data.invoiceNumber || 'data'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Invoice Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2 lg:grid-cols-3">
            <InfoItem label="Invoice Number" value={data.invoiceNumber} />
            <InfoItem label="Invoice Date" value={data.invoiceDate} />
            <InfoItem label="Vendor Name" value={data.vendorName} />
            <InfoItem label="Vendor Address" value={data.vendorAddress} className="lg:col-span-2" />
            <InfoItem label="Vendor City" value={data.vendorCity} />
            <InfoItem label="Vendor GSTIN" value={data.vendorGstinNumber} />
            <InfoItem label="Total (w/o Tax)" value={data.invoiceTotalWithoutGstTax} />
            <InfoItem label="Gross Amount" value={data.invoiceGrossAmount} className="font-bold" />
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleDownloadJson} variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Download JSON
          </Button>
        </CardFooter>
      </Card>
      
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Line Items</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">S/N</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead className="text-right">Rate</TableHead>
                <TableHead className="text-right">Net Amount</TableHead>
                <TableHead>Tax Details</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.lineItems.map((item) => (
                <TableRow key={item.serialNumber}>
                  <TableCell>{item.serialNumber}</TableCell>
                  <TableCell>
                    <div className="font-medium">{item.itemDescription}</div>
                    <div className="text-xs text-muted-foreground">HSN/SAC: {item.hsnSacCode} | Unit: {item.unit}</div>
                  </TableCell>
                  <TableCell className="text-right">{item.quantity}</TableCell>
                  <TableCell className="text-right">{item.rate}</TableCell>
                  <TableCell className="text-right">{item.netAmount}</TableCell>
                  <TableCell>
                    {item.taxDetails.map((tax, index) => (
                      <div key={index} className="text-xs whitespace-nowrap">
                        {tax.type}: {tax.rate} ({tax.amount})
                      </div>
                    ))}
                  </TableCell>
                  <TableCell className="text-right font-medium">{item.totalAmount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
};

const InfoItem = ({ label, value, className }: { label: string; value?: string, className?: string }) => (
  <div className={className}>
    <p className="text-sm text-muted-foreground">{label}</p>
    <p className="font-medium text-foreground">{value || 'N/A'}</p>
  </div>
);

const LoadingSkeleton = () => (
  <div className="space-y-8 animate-pulse">
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-1/3" />
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(8)].map((_, i) => (
            <div key={i}>
              <Skeleton className="h-4 w-1/4 mb-2" />
              <Skeleton className="h-5 w-3/4" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-1/4" />
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          {[...Array(3)].map((_, i) => (
            <div key={i} className="grid grid-cols-7 items-center gap-4 p-2">
              <Skeleton className="h-5 w-full col-span-1" />
              <Skeleton className="h-5 w-full col-span-2" />
              <Skeleton className="h-5 w-full col-span-1" />
              <Skeleton className="h-5 w-full col-span-1" />
              <Skeleton className="h-5 w-full col-span-1" />
              <Skeleton className="h-5 w-full col-span-1" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  </div>
);
