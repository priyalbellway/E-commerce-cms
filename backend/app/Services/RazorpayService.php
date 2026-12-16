<?php

namespace App\Services;



use Razorpay\Api\Api;

class RazorpayService
{
    protected Api $razorpay;

    public function __construct()
    {
        $key = config('services.razorpay.key');
        $secret = config('services.razorpay.secret');

        if (empty($key) || empty($secret)) {
            throw new \RuntimeException(
                'Razorpay credentials are not configured.'
            );
        }

        $this->razorpay = new Api($key, $secret);
    }

    /**
     * Create a Razorpay order.
     */
    public function createOrder(array $data): array
    {
        $razorpayOrder = $this->razorpay->order->create([
            'receipt' => $data['receipt'],
            'amount' => $data['amount'],
            'currency' => $data['currency'] ?? 'INR',
        ]);

        return $razorpayOrder->toArray();
    }

    /**
     * Verify Razorpay payment signature.
     */
    public function verifyPaymentSignature(
        string $razorpayOrderId,
        string $razorpayPaymentId,
        string $razorpaySignature
    ): bool {
        try {
            $this->razorpay->utility->verifyPaymentSignature([
                'razorpay_order_id' => $razorpayOrderId,
                'razorpay_payment_id' => $razorpayPaymentId,
                'razorpay_signature' => $razorpaySignature,
            ]);

            return true;

        } catch (\Razorpay\Api\Errors\SignatureVerificationError $e) {
            return false;
        }
    }

    /**
     * Fetch actual payment details from Razorpay.
     */
    public function fetchPayment(string $razorpayPaymentId): array
    {
        $payment = $this->razorpay->payment->fetch(
            $razorpayPaymentId
        );

        return $payment->toArray();
    }
}
