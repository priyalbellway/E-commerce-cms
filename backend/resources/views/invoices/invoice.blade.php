
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Invoice - {{ $invoice->invoice_number }}</title>

    <style>
        @page {
            margin: 35px;
        }

        body {
            font-family: DejaVu Sans, sans-serif;
            color: #292929;
            font-size: 11px;
            line-height: 1.5;
        }

        .header {
            width: 100%;
            border-bottom: 3px solid #c9a96e;
            padding-bottom: 18px;
            margin-bottom: 25px;
        }

        .header td {
            vertical-align: top;
        }

        .brand {
            font-size: 30px;
            font-weight: bold;
            color: #171713;
            letter-spacing: 2px;
        }

        .gold {
            color: #a88952;
        }

        .invoice-title {
            font-size: 25px;
            font-weight: bold;
            text-align: right;
            letter-spacing: 2px;
            color: #171713;
        }

        .invoice-number {
            text-align: right;
            color: #666;
            margin-top: 5px;
            line-height: 1.8;
        }

        .section-title {
            font-size: 12px;
            font-weight: bold;
            color: #a88952;
            text-transform: uppercase;
            margin-bottom: 8px;
            letter-spacing: 0.5px;
        }

        .details-table {
            width: 100%;
            margin-bottom: 25px;
        }

        .details-table td {
            width: 50%;
            vertical-align: top;
        }

        .muted {
            color: #777;
        }

        .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
        }

        .items-table th {
            background: #171713;
            color: #ffffff;
            padding: 10px 7px;
            text-align: left;
            font-size: 9px;
        }

        .items-table td {
            padding: 10px 7px;
            border-bottom: 1px solid #e8e5df;
            vertical-align: top;
        }

        .text-right {
            text-align: right;
        }

        .text-center {
            text-align: center;
        }

        /* Invoice totals section */
       .totals-wrapper {
    width: 100%;
    margin-top: 10px;
}

.totals-table {
    width: 100%;
    border-collapse: collapse;
    border: 1px solid #e8e5df;
    background: #ffffff;
}

        .totals-table td {
            padding: 9px 12px;
            border-bottom: 1px solid #eeeae3;
            font-size: 10px;
        }

        .totals-table td:first-child {
            color: #555;
        }

        .totals-table td:last-child {
            text-align: right;
            font-weight: bold;
            color: #292929;
            white-space: nowrap;
        }

        .discount-row td:last-child {
            color: #43845b;
        }

        .shipping-row td,
        .tax-row td {
            color: #555;
        }

        .grand-total td {
            background: #f5f0e7;
            color: #171713 !important;
            font-weight: bold;
            font-size: 13px;
            padding: 13px 12px;
            border-top: 2px solid #c9a96e;
            border-bottom: none;
        }

        .grand-total td:last-child {
            color: #a88952 !important;
            font-size: 15px;
        }

        /* Footer */
        .footer {
            margin-top: 45px;
            padding: 15px 10px;
            border-top: 2px solid #c9a96e;
            background: #f8f7f4;
            text-align: center;
            color: #777;
            font-size: 9px;
            line-height: 1.9;
        }

        .footer-thanks {
            color: #171713;
            font-size: 12px;
            font-weight: bold;
        }

        .footer-contact {
            color: #a88952;
        }

        .variant {
            color: #777;
            font-size: 9px;
        }
    </style>
</head>

<body>

@php
    $billing = $invoice->billing_snapshot ?? [];

    $customerName = $billing['full_name']
        ?? $billing['customer_name']
        ?? 'Customer';

    $addressParts = array_filter([
        $billing['address_line_1'] ?? null,
        $billing['address_line_2'] ?? null,
        $billing['city'] ?? null,
        $billing['state'] ?? null,
        $billing['postal_code'] ?? null,
        $billing['country'] ?? null,
    ]);

    $formatAmount = function ($amount) {
        return number_format((float) $amount, 2);
    };
@endphp

<table class="header">
    <tr>
        <td>
            <div class="brand">NOVA<span class="gold">.</span></div>
            <div class="muted">Your Style, Your Lifestyle.</div>
        </td>

        <td>
            <div class="invoice-title">INVOICE</div>
            <div class="invoice-number">
                <strong>Invoice No:</strong>
                {{ $invoice->invoice_number }}<br>

                <strong>Invoice Date:</strong>
                {{ \Carbon\Carbon::parse($invoice->invoice_date)->format('d M Y') }}
            </div>
        </td>
    </tr>
</table>

<table class="details-table">
    <tr>
        <td>
            <div class="section-title">Billed By</div>
            <strong>NOVA</strong><br>
            <span class="muted">Customer Support: support@nova.com</span>
        </td>

        <td>
            <div class="section-title">Bill To</div>
            <strong>{{ $customerName }}</strong><br>

            @if(!empty($billing['phone']))
                {{ $billing['phone'] }}<br>
            @endif

            {{ implode(', ', $addressParts) }}
        </td>
    </tr>
</table>

<div class="section-title">Order Information</div>

<table class="details-table">
    <tr>
        <td>
            <strong>Order Number:</strong><br>
            {{ $order->order_number }}
        </td>

        <td>
            <strong>Payment Status:</strong><br>
            <span class="gold">Paid</span>
        </td>
    </tr>
</table>

<div class="section-title">Items Purchased</div>

<table class="items-table">
    <thead>
        <tr>
            <th>Product</th>
            <th class="text-center">Qty</th>
            <th class="text-right">Unit Price</th>
            <th class="text-center">GST %</th>
            <th class="text-right">GST Amount</th>
            <th class="text-right">Total</th>
        </tr>
    </thead>

    <tbody>
        @foreach($order->orderItems as $item)
            <tr>
                <td>
                    <strong>{{ $item->product_name }}</strong>

                    @if($item->sku)
                        <br>
                        <span class="variant">SKU: {{ $item->sku }}</span>
                    @endif

                    @if(!empty($item->variant_details))
                        <br>
                        <span class="variant">
                            @foreach($item->variant_details as $key => $value)
                                {{ ucfirst($key) }}: {{ $value }}
                                @if(!$loop->last), @endif
                            @endforeach
                        </span>
                    @endif
                </td>

                <td class="text-center">
                    {{ $item->quantity }}
                </td>

                <td class="text-right">
                    ₹{{ $formatAmount($item->unit_price) }}
                </td>

                <td class="text-center">
                    {{ $formatAmount($item->gst_rate) }}%
                </td>

                <td class="text-right">
                    ₹{{ $formatAmount($item->tax_amount) }}
                </td>

                <td class="text-right">
                    ₹{{ $formatAmount($item->total_price) }}
                </td>
            </tr>
        @endforeach
    </tbody>
</table>

<!-- Professional Invoice Summary -->
<div class="totals-wrapper">
    <table class="totals-table">
        <tr>
            <td>Subtotal</td>
            <td>
                ₹{{ $formatAmount($invoice->subtotal) }}
            </td>
        </tr>

        <tr class="discount-row">
            <td>Discount</td>
            <td>
                - ₹{{ $formatAmount($invoice->discount) }}
            </td>
        </tr>

        <tr class="shipping-row">
            <td>Shipping Charge</td>
            <td>
                ₹{{ $formatAmount($invoice->shipping_charge) }}
            </td>
        </tr>

        <tr class="tax-row">
            <td>GST / Tax</td>
            <td>
                ₹{{ $formatAmount($invoice->tax_amount) }}
            </td>
        </tr>

        <tr class="grand-total">
            <td>Grand Total</td>
            <td>
                ₹{{ $formatAmount($invoice->total_amount) }}
            </td>
        </tr>
    </table>
</div>

<div class="footer">
    <div class="footer-thanks">
        Thank you for shopping with NOVA.
    </div>

    <div class="footer-contact">
        For assistance, contact support@nova.com
    </div>
</div>

</body>
</html>
