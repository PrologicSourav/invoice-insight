# **App Name**: Invoice Insights

## Core Features:

- Invoice Upload: Enable users to upload invoices from their local machine in PDF or image format.
- Invoice Data Extraction: Leverage Google AI to scan uploaded invoices and extract key details such as invoice number, date, vendor information, line items, tax details, discounts, and totals. The AI tool will incorporate supplier's geolocation data to find the applicable tax structures.
- Structured Data Display: Display extracted invoice details in a structured and user-friendly format, including header information (invoice number, date, vendor details, etc.) and line item details (description, quantity, rate, tax, etc.).
- Invoice Header Details: Showcase header information including invoice number, invoice date, vendor name, vendor address, vendor city, vendor GSTIN number, invoice total without GST/Tax and invoice gross amount
- Line Item Details: Display information related to line items including serial number, item description, unit, rate, quantity, net amount, all tax details, their types, rates, and amounts, discount amount, total amount, and HSN/SAC Code

## Style Guidelines:

- Primary color: HSL 210, 60%, 50% (approximately #3385FF). This provides a professional and trustworthy feel.
- Background color: HSL 210, 20%, 98% (approximately #F9FAFC). A light, desaturated background ensures readability and a clean interface.
- Accent color: HSL 180, 50%, 40% (approximately #339999). This color complements the primary and offers a contrasting shade for interactive elements.
- Body and headline font: 'Inter', a sans-serif font, providing a clean and modern look that is easy to read.
- Use a clean and structured layout with clear sections for invoice header, line items, and totals.
- Use subtle animations for loading states and data updates to enhance user experience.