<?php

namespace App\Http\Controllers\Api;



use App\Http\Controllers\Controller;
use App\Models\Order;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class InvoiceController extends Controller
{
    /**
     * Download invoice for authenticated customer.
     */
    public function downloadCustomerInvoice(Request $request, $id)
    {
        $order = Order::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->where('payment_status', 'paid')
            ->whereHas('payments', function ($query) {
                $query->where('payment_status', 'paid');
            })
            ->with(['invoice', 'orderItems'])
            ->firstOrFail();

        return $this->generateInvoicePdf($order);
    }

    /**
     * Download invoice for admin.
     */
    public function downloadAdminInvoice($id)
    {
        $order = Order::where('id', $id)
            ->where('payment_status', 'paid')
            ->whereHas('payments', function ($query) {
                $query->where('payment_status', 'paid');
            })
            ->with(['invoice', 'orderItems'])
            ->firstOrFail();

        return $this->generateInvoicePdf($order);
    }

    /**
     * Generate and download invoice PDF.
     */
    private function generateInvoicePdf(Order $order)
    {
        $invoice = $order->invoice;

        if (!$invoice) {
            return response()->json([
                'status' => false,
                'message' => 'Invoice not found for this order.',
            ], 404);
        }

        $order->load([
            'orderItems',
            'invoice',
        ]);

        $pdf = Pdf::loadView('invoices.invoice', [
            'order' => $order,
            'invoice' => $invoice,
        ])->setPaper('a4', 'portrait');

        $directory = 'invoices';

        Storage::disk('public')->makeDirectory($directory);

        $fileName = $invoice->invoice_number . '.pdf';

        $filePath = $directory . '/' . $fileName;

        Storage::disk('public')->put(
            $filePath,
            $pdf->output()
        );

        $invoice->update([
            'pdf_path' => $filePath,
        ]);

        return response()->download(
            Storage::disk('public')->path($filePath),
            $fileName,
            [
                'Content-Type' => 'application/pdf',
            ]
        );
    }
}
