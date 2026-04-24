import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  CircularProgress,
  Alert,
  Divider,
} from '@mui/material';
import { Payment, CreditCard, Security, CheckCircle } from '@mui/icons-material';
import API_URL from '../config/api';

const RazorpayPayment = ({ open, onClose, amount, orderData, onSuccess, onFailure }) => {
  const [loading, setLoading] = useState(false);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  // Load Razorpay script
  useEffect(() => {
    if (open && !window.Razorpay) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => {
        console.log('Razorpay script loaded');
        setRazorpayLoaded(true);
      };
      script.onerror = () => {
        console.error('Failed to load Razorpay script');
        setRazorpayLoaded(false);
      };
      document.body.appendChild(script);
    } else if (window.Razorpay) {
      setRazorpayLoaded(true);
    }
  }, [open]);

  const handlePayment = async () => {
    setLoading(true);
    
    try {
      const token = localStorage.getItem('token');
      
      // Create Razorpay order
      const orderResponse = await fetch(`${API_URL}/razorpay/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: amount,
          currency: 'INR',
          receipt: `receipt_${Date.now()}`,
        }),
      });

      const orderDataResponse = await orderResponse.json();

      if (!orderDataResponse.success) {
        throw new Error(orderDataResponse.message || 'Failed to create payment order');
      }

      const options = {
        key: orderDataResponse.key,
        amount: orderDataResponse.amount,
        currency: orderDataResponse.currency,
        name: 'Pizza Shop',
        description: `Order Payment - ${orderData.orderId}`,
        image: '/pizza-logo.png',
        order_id: orderDataResponse.orderId,
        handler: async (response) => {
          // Verify payment
          try {
            const verifyResponse = await fetch(`${API_URL}/razorpay/verify-payment`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                orderData: orderData,
              }),
            });

            const verifyResult = await verifyResponse.json();

            if (verifyResult.success) {
              onSuccess(verifyResult);
            } else {
              onFailure(verifyResult.message || 'Payment verification failed');
            }
          } catch (error) {
            console.error('Verification error:', error);
            onFailure('Payment verification failed');
          }
        },
        prefill: {
          name: orderData.deliveryDetails?.fullName || '',
          email: orderData.customerEmail || '',
          contact: orderData.deliveryDetails?.phone || '',
        },
        notes: {
          address: orderData.deliveryDetails?.address || '',
          orderId: orderData.orderId,
        },
        theme: {
          color: '#ef4444',
        },
        modal: {
          ondismiss: () => {
            onFailure('Payment cancelled by user');
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error('Payment error:', error);
      onFailure(error.message);
    } finally {
      setLoading(false);
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ textAlign: 'center', bgcolor: '#ef4444', color: 'white' }}>
        <CreditCard sx={{ mr: 1, verticalAlign: 'middle' }} />
        Secure Payment
      </DialogTitle>
      <DialogContent sx={{ py: 3 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: '#ef4444' }}>
            ₹{amount}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Order ID: {orderData?.orderId}
          </Typography>
          
          <Divider sx={{ my: 2 }} />
          
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mb: 3, flexWrap: 'wrap' }}>
            <Payment sx={{ color: '#3b82f6' }} />
            <Typography variant="caption">Credit/Debit Card</Typography>
            <Typography variant="caption">•</Typography>
            <Typography variant="caption">UPI</Typography>
            <Typography variant="caption">•</Typography>
            <Typography variant="caption">NetBanking</Typography>
            <Typography variant="caption">•</Typography>
            <Typography variant="caption">Wallet</Typography>
          </Box>
          
          <Alert severity="info" sx={{ mt: 2, textAlign: 'left' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Security fontSize="small" />
              <Typography variant="caption">
                Your payment is secured by Razorpay. We never store your card details.
              </Typography>
            </Box>
          </Alert>

          {!razorpayLoaded && open && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Loading payment gateway...
            </Alert>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 0, gap: 2 }}>
        <Button 
          onClick={onClose} 
          variant="outlined" 
          fullWidth
          sx={{ py: 1.5 }}
        >
          Cancel
        </Button>
        <Button
          onClick={handlePayment}
          variant="contained"
          fullWidth
          disabled={loading || !razorpayLoaded}
          sx={{ 
            bgcolor: '#ef4444', 
            '&:hover': { bgcolor: '#dc2626' },
            py: 1.5,
          }}
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : `Pay ₹${amount}`}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default RazorpayPayment;