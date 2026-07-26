import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import './App.css';
import {
  createOrder,
  createRazorpayOrder,
  createUpiIntent,
  fetchPaymentConfig,
  fetchProducts,
  markManualPayment,
  verifyPayment,
} from './services/api';

const defaultCustomer = {
  customerName: 'Demo Customer',
  customerEmail: 'demo@example.com',
  customerPhone: '9876543210',
  customerAddress: 'Bengaluru, Karnataka',
};

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState(defaultCustomer);
  const [config, setConfig] = useState(null);
  const [order, setOrder] = useState(null);
  const [upiQr, setUpiQr] = useState('');
  const [upiUrl, setUpiUrl] = useState('');
  const [status, setStatus] = useState('Loading demo store...');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([fetchProducts(), fetchPaymentConfig()])
      .then(([productData, paymentConfig]) => {
        setProducts(productData);
        setCart(productData.slice(0, 2).map((product) => ({ ...product, quantity: 1 })));
        setConfig(paymentConfig);
        setStatus('Ready. Add your Razorpay keys for real payments.');
      })
      .catch((error) => setStatus(error.message));
  }, []);

  const subtotal = useMemo(
    () => cart.reduce((total, item) => total + item.price * item.quantity, 0),
    [cart],
  );
  const tax = Math.round(subtotal * 0.18 * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;

  const updateQuantity = (productId, delta) => {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item._id === productId ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const addToCart = (product) => {
    setCart((currentCart) => {
      const existing = currentCart.find((item) => item._id === product._id);
      if (existing) {
        return currentCart.map((item) =>
          item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...currentCart, { ...product, quantity: 1 }];
    });
  };

  const buildOrderPayload = () => ({
    ...customer,
    items: cart.map((item) => ({
      productId: item._id,
      productName: item.name,
      quantity: item.quantity,
      price: item.price,
    })),
  });

  const createLocalOrder = async () => {
    if (!cart.length) {
      throw new Error('Add at least one item to cart.');
    }
    const createdOrder = await createOrder(buildOrderPayload());
    setOrder(createdOrder);
    return createdOrder;
  };

  const handleRazorpayCheckout = async () => {
    setBusy(true);
    setStatus('Creating Razorpay order...');
    try {
      const createdOrder = order || (await createLocalOrder());
      const paymentOrder = await createRazorpayOrder(createdOrder.orderId, createdOrder.amount);

      if (paymentOrder.demoMode || !paymentOrder.keyId) {
        setStatus('Demo mode: add Razorpay API keys in backend/.env to open live checkout.');
        return;
      }

      const scriptReady = await loadRazorpayScript();
      if (!scriptReady) {
        throw new Error('Razorpay Checkout script could not load.');
      }

      const checkout = new window.Razorpay({
        key: paymentOrder.keyId,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency,
        name: config?.merchantName || 'Payment Demo',
        description: `Order ${createdOrder.orderId}`,
        order_id: paymentOrder.id,
        prefill: {
          name: customer.customerName,
          email: customer.customerEmail,
          contact: customer.customerPhone,
        },
        notes: {
          local_order_id: createdOrder.orderId,
        },
        theme: {
          color: '#136f63',
        },
        handler: async (response) => {
          await verifyPayment({
            orderId: createdOrder.orderId,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });
          setStatus('Payment verified successfully.');
        },
      });

      checkout.open();
      setStatus('Razorpay Checkout opened. Use test cards/UPI in test mode.');
    } catch (error) {
      setStatus(error.message);
    } finally {
      setBusy(false);
    }
  };

  const handleGenerateUpiQr = async () => {
    setBusy(true);
    setStatus('Generating UPI QR...');
    try {
      const createdOrder = order || (await createLocalOrder());
      const intent = await createUpiIntent({
        orderId: createdOrder.orderId,
        amount: createdOrder.amount,
        note: `Payment for ${createdOrder.orderId}`,
      });

      if (!intent.configured) {
        setUpiQr('');
        setUpiUrl('');
        setStatus(intent.message);
        return;
      }

      const qrDataUrl = await QRCode.toDataURL(intent.upiUrl, {
        width: 280,
        margin: 2,
        color: {
          dark: '#10201d',
          light: '#ffffff',
        },
      });

      setUpiQr(qrDataUrl);
      setUpiUrl(intent.upiUrl);
      setStatus('UPI QR ready. Scan it with any UPI app and then confirm manually.');
    } catch (error) {
      setStatus(error.message);
    } finally {
      setBusy(false);
    }
  };

  const handleManualConfirmation = async (method) => {
    setBusy(true);
    setStatus('Saving manual payment status...');
    try {
      const createdOrder = order || (await createLocalOrder());
      const result = await markManualPayment({
        orderId: createdOrder.orderId,
        amount: createdOrder.amount,
        method,
        reference: 'Customer reported payment from demo UI',
      });
      setStatus(result.message);
    } catch (error) {
      setStatus(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="app-shell">
      <section className="hero-band">
        <div className="hero-copy">
          <p className="eyebrow">Razorpay + UPI demo</p>
          <h1>Payment website with cart, checkout, and QR collection</h1>
          <p>
            This app is ready for Razorpay Checkout and direct UPI QR payments. It runs in demo
            mode until you add your own keys.
          </p>
        </div>
        <div className="status-panel">
          <span className={config?.razorpayConfigured ? 'status-dot live' : 'status-dot'} />
          <div>
            <strong>{config?.razorpayConfigured ? 'Razorpay configured' : 'Demo mode'}</strong>
            <p>{status}</p>
          </div>
        </div>
      </section>

      <section className="workspace-grid">
        <div className="catalog-section">
          <div className="section-heading">
            <p className="eyebrow">Products</p>
            <h2>Sell anything you want</h2>
          </div>
          <div className="product-grid">
            {products.map((product) => (
              <article className="product-card" key={product._id}>
                <img src={product.image} alt={product.name} />
                <div>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                </div>
                <div className="product-footer">
                  <strong>Rs {product.price.toLocaleString('en-IN')}</strong>
                  <button type="button" onClick={() => addToCart(product)}>
                    Add
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="checkout-panel">
          <div className="section-heading">
            <p className="eyebrow">Checkout</p>
            <h2>Customer and payment</h2>
          </div>

          <div className="form-grid">
            {Object.entries(customer).map(([key, value]) => (
              <label key={key}>
                <span>{key.replace('customer', '')}</span>
                <input
                  value={value}
                  onChange={(event) => setCustomer({ ...customer, [key]: event.target.value })}
                />
              </label>
            ))}
          </div>

          <div className="cart-list">
            {cart.map((item) => (
              <div className="cart-row" key={item._id}>
                <div>
                  <strong>{item.name}</strong>
                  <span>Rs {item.price.toLocaleString('en-IN')}</span>
                </div>
                <div className="quantity-control">
                  <button type="button" onClick={() => updateQuantity(item._id, -1)}>
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button type="button" onClick={() => updateQuantity(item._id, 1)}>
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="totals">
            <span>Subtotal</span>
            <strong>Rs {subtotal.toLocaleString('en-IN')}</strong>
            <span>GST 18%</span>
            <strong>Rs {tax.toLocaleString('en-IN')}</strong>
            <span>Total</span>
            <strong>Rs {total.toLocaleString('en-IN')}</strong>
          </div>

          <div className="payment-actions">
            <button type="button" className="primary-action" disabled={busy} onClick={handleRazorpayCheckout}>
              Pay with Razorpay
            </button>
            <button type="button" disabled={busy} onClick={handleGenerateUpiQr}>
              Generate UPI QR
            </button>
          </div>

          {upiQr && (
            <div className="qr-box">
              <img src={upiQr} alt="UPI QR code" />
              <a href={upiUrl}>Open UPI app</a>
              <button type="button" onClick={() => handleManualConfirmation('upi_qr')}>
                I received this UPI payment
              </button>
            </div>
          )}

          <div className="manual-methods">
            <button type="button" onClick={() => handleManualConfirmation('bank_transfer')}>
              Mark bank transfer
            </button>
            <button type="button" onClick={() => handleManualConfirmation('cash_on_delivery')}>
              Mark cash on delivery
            </button>
          </div>
        </aside>
      </section>

      <section className="setup-section">
        <div>
          <p className="eyebrow">Your setup checklist</p>
          <h2>Things you need to add</h2>
        </div>
        <ol>
          <li>Create a Razorpay account, finish KYC, then copy test API keys.</li>
          <li>Copy backend/.env.example to backend/.env and fill RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.</li>
          <li>Add MERCHANT_UPI_ID if you want direct UPI QR collection outside Checkout.</li>
          <li>Add MONGODB_URI when you want orders and payments saved permanently.</li>
          <li>Use Razorpay test mode first. Switch to live keys only after testing refunds, failures, and webhooks.</li>
        </ol>
      </section>
    </main>
  );
}

export default App;
