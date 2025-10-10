"use client";

import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';

// This is a mock function to simulate creating an order on the backend.
// In a real application, this would make a network request to your server.
async function createOrder(amount: number, description: string) {
  // Mocking an API call
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // This is a fake order ID. In a real app, your server would generate
  // this by calling the Razorpay Orders API.
  const mockOrderId = `order_${Math.random().toString(36).substr(2, 9)}`;
  
  console.log(`Mock order created: ${mockOrderId} for amount ${amount}`);
  
  return {
    amount: amount * 100, // Amount in paise
    id: mockOrderId,
    currency: 'INR',
  };
}


const useRazorpayScript = () => {
    const [scriptLoaded, setScriptLoaded] = useState(false);

    useEffect(() => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        script.onload = () => setScriptLoaded(true);
        script.onerror = () => {
            console.error('Razorpay script failed to load.');
            setScriptLoaded(false);
        };
        document.body.appendChild(script);

        return () => {
            document.body.removeChild(script);
        };
    }, []);

    return scriptLoaded;
};

interface RazorpayButtonProps {
    amount: number;
    description: string;
}

export default function RazorpayButton({ amount, description }: RazorpayButtonProps) {
    const scriptLoaded = useRazorpayScript();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);

    const handlePayment = async () => {
        if (!scriptLoaded) {
            toast({
                variant: 'destructive',
                title: 'Payment Gateway Not Ready',
                description: 'Please wait a moment and try again.',
            });
            return;
        }

        setIsLoading(true);

        try {
            const order = await createOrder(amount, description);
            
            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, // Your Razorpay Key ID
                amount: order.amount,
                currency: order.currency,
                name: 'NestEase',
                description: description,
                order_id: order.id,
                handler: function (response: any) {
                    toast({
                        title: 'Payment Successful!',
                        description: `Payment ID: ${response.razorpay_payment_id}`,
                    });
                    // In a real app, you would now verify the payment signature on your backend
                    console.log('Payment successful:', response);
                },
                prefill: {
                    name: 'Test Student',
                    email: 'student@example.com',
                    contact: '9999999999',
                },
                notes: {
                    address: 'NestEase Student Housing',
                },
                theme: {
                    color: '#22C55E', // Green
                },
            };

            const rzp = new (window as any).Razorpay(options);
            rzp.open();

            rzp.on('payment.failed', function (response: any) {
                toast({
                    variant: 'destructive',
                    title: 'Payment Failed',
                    description: response.error.description || 'Something went wrong.',
                });
                console.error('Payment failed:', response.error);
            });

        } catch (error) {
             toast({
                variant: 'destructive',
                title: 'Error Creating Order',
                description: 'Could not initiate payment. Please try again.',
            });
            console.error('Order creation failed:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Button onClick={handlePayment} disabled={isLoading || !scriptLoaded} className="w-full">
            {isLoading ? "Processing..." : `Pay ₹${amount} with Razorpay`}
        </Button>
    );
}
