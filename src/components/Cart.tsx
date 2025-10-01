import React, { useState } from 'react';
import { ShoppingCart, X, Trash2, CreditCard, Mail, CheckCircle, Sparkles } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { sendOrderConfirmation } from '../utils/emailService';

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
}

const Cart: React.FC<CartProps> = ({ isOpen, onClose }) => {
  const { items, removeFromCart, clearCart, getTotalPrice } = useCart();
  const [showCheckout, setShowCheckout] = useState(false);
  const [email, setEmail] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);

  const handleCheckout = async () => {
    if (!email) {
      alert('Please enter your email address');
      return;
    }

    setIsProcessing(true);

    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Send email using EmailJS or similar service
    try {
      const orderDetails = {
        items: items,
        total: getTotalPrice(),
        email: email,
        orderNumber: Math.random().toString(36).substr(2, 9).toUpperCase()
      };

      const emailSent = await sendOrderConfirmation(orderDetails);
      
      if (emailSent) {
        setOrderComplete(true);
        clearCart();
      } else {
        throw new Error('Failed to send confirmation email');
      }
    } catch (error) {
      console.error('Error sending email:', error);
      alert('There was an error processing your order. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const resetCart = () => {
    setShowCheckout(false);
    setOrderComplete(false);
    setEmail('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-themed-primary rounded-2xl shadow-themed-lg max-w-md w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-themed">
          <div className="flex items-center space-x-2">
            <ShoppingCart className="w-6 h-6 text-accent-primary" />
            <h2 className="text-xl font-bold text-themed-primary">
              {orderComplete ? 'Order Complete!' : showCheckout ? 'Checkout' : 'Shopping Cart'}
            </h2>
          </div>
          <button
            onClick={resetCart}
            className="p-2 hover:bg-themed-tertiary rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-themed-secondary" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {orderComplete ? (
            <div className="text-center space-y-6">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-themed-primary mb-2">Thank You!</h3>
                <p className="text-themed-secondary">
                  Your order has been processed successfully. A confirmation email has been sent to{' '}
                  <span className="font-semibold text-accent-primary">{email}</span>
                </p>
              </div>
              <div className="bg-themed-secondary p-4 rounded-lg">
                <p className="text-sm text-themed-secondary">
                  Order Number: <span className="font-mono font-bold text-themed-primary">
                    {Math.random().toString(36).substr(2, 9).toUpperCase()}
                  </span>
                </p>
              </div>
            </div>
          ) : showCheckout ? (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-themed-primary mb-4">Order Summary</h3>
                <div className="space-y-3">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between items-center py-2 border-b border-themed">
                      <div>
                        <p className="font-medium text-themed-primary">{item.title}</p>
                        <p className="text-sm text-themed-secondary">{item.category}</p>
                      </div>
                      <p className="font-semibold text-themed-primary">${item.price}</p>
                    </div>
                  ))}
                  <div className="flex justify-between items-center pt-3 text-lg font-bold">
                    <span className="text-themed-primary">Total:</span>
                    <span className="text-accent-primary">${getTotalPrice().toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-themed-primary mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-themed-secondary" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="w-full pl-10 pr-4 py-3 border border-themed bg-themed-secondary text-themed-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-primary"
                  />
                </div>
                <p className="text-xs text-themed-secondary mt-2">
                  We'll send your digital products and receipt to this email
                </p>
              </div>

              <div className="bg-themed-secondary p-4 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <Sparkles className="w-5 h-5 text-accent-primary" />
                  <span className="font-semibold text-themed-primary">Free Checkout (Testing)</span>
                </div>
                <p className="text-sm text-themed-secondary">
                  This is a demo checkout. No payment will be processed, but you'll receive a confirmation email.
                </p>
              </div>
            </div>
          ) : (
            <div>
              {items.length === 0 ? (
                <div className="text-center py-8">
                  <ShoppingCart className="w-16 h-16 text-themed-tertiary mx-auto mb-4" />
                  <p className="text-themed-secondary">Your cart is empty</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-4 bg-themed-secondary rounded-lg">
                      <div className="flex-1">
                        <h3 className="font-medium text-themed-primary">{item.title}</h3>
                        <p className="text-sm text-themed-secondary">{item.category}</p>
                        <p className="text-lg font-semibold text-accent-primary">${item.price}</p>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {!orderComplete && (
          <div className="p-6 border-t border-themed">
            {showCheckout ? (
              <div className="space-y-3">
                <button
                  onClick={handleCheckout}
                  disabled={isProcessing || !email}
                  className="w-full bg-accent-primary text-white py-3 px-4 rounded-lg font-semibold hover:bg-accent-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {isProcessing ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5" />
                      <span>Complete Order (Free)</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => setShowCheckout(false)}
                  className="w-full bg-themed-tertiary text-themed-primary py-2 px-4 rounded-lg font-medium hover:bg-themed-secondary transition-colors"
                >
                  Back to Cart
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {items.length > 0 && (
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span className="text-themed-primary">Total:</span>
                    <span className="text-accent-primary">${getTotalPrice().toFixed(2)}</span>
                  </div>
                )}
                <button
                  onClick={() => setShowCheckout(true)}
                  disabled={items.length === 0}
                  className="w-full bg-accent-primary text-white py-3 px-4 rounded-lg font-semibold hover:bg-accent-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  <CreditCard className="w-5 h-5" />
                  <span>Proceed to Checkout</span>
                </button>
                {items.length > 0 && (
                  <button
                    onClick={clearCart}
                    className="w-full bg-themed-tertiary text-themed-primary py-2 px-4 rounded-lg font-medium hover:bg-themed-secondary transition-colors"
                  >
                    Clear Cart
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;