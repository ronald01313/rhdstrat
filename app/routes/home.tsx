import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import type { Product, CartItem } from "../lib/types";

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [cashReceived, setCashReceived] = useState(0);
  const [transactionComplete, setTransactionComplete] = useState(false);
  const [lastTransaction, setLastTransaction] = useState<any>(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    const { data, error } = await supabase.from("products").select("*");
    
    const fallbackImages: Record<string, string> = {
      "Burger": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=2000&auto=format&fit=crop",
      "Fries": "https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?q=80&w=2000&auto=format&fit=crop",
      "Coke": "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?q=80&w=2000&auto=format&fit=crop",
      "Ice Cream": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=2000&auto=format&fit=crop"
    };

    if (error) {
      console.error("Error fetching products:", error);
      // Fallback data for demo if DB is not setup yet
      setProducts([
        { id: "1", name: "Burger", description: "Delicious beef burger", price: 5.99, image_url: fallbackImages["Burger"], category: "Main" },
        { id: "2", name: "Fries", description: "Crispy golden fries", price: 2.49, image_url: fallbackImages["Fries"], category: "Sides" },
        { id: "3", name: "Coke", description: "Refreshing cola", price: 1.99, image_url: fallbackImages["Coke"], category: "Drinks" },
        { id: "4", name: "Ice Cream", description: "Vanilla soft serve", price: 1.49, image_url: fallbackImages["Ice Cream"], category: "Dessert" },
      ]);
    } else {
      // Map through data and apply fallback images if image_url is missing
      const productsWithImages = (data || []).map(product => ({
        ...product,
        image_url: product.image_url || fallbackImages[product.name] || null
      }));
      setProducts(productsWithImages);
    }
  }

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = async () => {
    if (cashReceived < total) {
      alert("Insufficient cash!");
      return;
    }

    const change = cashReceived - total;

    // Record transaction
    const { data: transaction, error: tError } = await supabase
      .from("transactions")
      .insert([
        {
          total_amount: total,
          cash_received: cashReceived,
          change_given: change,
          status: "completed",
        },
      ])
      .select()
      .single();

    if (tError) {
      console.error("Error recording transaction:", tError);
      alert("Failed to record transaction");
      return;
    }

    // Record items
    const itemsToInsert = cart.map((item) => ({
      transaction_id: transaction.id,
      product_id: item.id,
      quantity: item.quantity,
      price_at_time: item.price,
    }));

    const { error: iError } = await supabase.from("transaction_items").insert(itemsToInsert);

    if (iError) {
      console.error("Error recording transaction items:", iError);
    }

    setLastTransaction({ ...transaction, items: cart });
    setTransactionComplete(true);
    setIsCheckingOut(false);
    setCart([]);
  };

  const reset = () => {
    setTransactionComplete(false);
    setLastTransaction(null);
    setCashReceived(0);
  };

  if (transactionComplete && lastTransaction) {
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-2 md:p-4">
        <div className="bg-white p-6 md:p-8 rounded-lg shadow-xl max-w-md w-full text-center">
          <h1 className="text-2xl md:text-3xl font-bold mb-4">Receipt</h1>
          <div className="border-t border-b py-4 my-4 text-left">
            {lastTransaction.items.map((item: any) => (
              <div key={item.id} className="flex justify-between mb-2 text-sm md:text-base">
                <span>{item.name} x{item.quantity}</span>
                <span>₱{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div className="border-t pt-4 mt-4 font-bold text-sm md:text-base">
              <div className="flex justify-between">
                <span>Total:</span>
                <span>₱{lastTransaction.total_amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600 font-normal">
                <span>Cash Received:</span>
                <span>₱{lastTransaction.cash_received.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600 font-normal">
                <span>Change:</span>
                <span>₱{lastTransaction.change_given.toFixed(2)}</span>
              </div>
            </div>
          </div>
          <p className="text-green-600 font-bold text-lg md:text-xl mb-6">Transaction Successful!</p>
          <button
            onClick={reset}
            className="w-full bg-blue-600 text-white py-3 md:py-4 rounded-xl text-xl md:text-2xl font-bold hover:bg-blue-700 active:scale-95 transition-all"
          >
            Finish & New Order
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      {/* Product Selection */}
      <div className="flex-1 p-4 md:p-6 overflow-y-auto">
        <header className="mb-6 md:mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900">Digital Menu</h1>
            <p className="text-gray-500 text-base md:text-lg">Select items to add to your order</p>
          </div>
          {cart.length > 0 && (
            <button 
              onClick={() => document.getElementById('your-order')?.scrollIntoView({ behavior: 'smooth' })}
              className="lg:hidden bg-blue-600 text-white p-3 rounded-full shadow-lg relative"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {cart.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            </button>
          )}
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              onClick={() => addToCart(product)}
              className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 cursor-pointer active:scale-95 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="h-40 bg-gray-100 rounded-xl mb-4 overflow-hidden flex items-center justify-center text-gray-400">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl font-bold">{product.name[0]}</span>
                  )}
                </div>
                <h3 className="text-lg md:text-xl font-bold text-gray-800">{product.name}</h3>
                <p className="text-gray-500 text-xs md:text-sm mt-1">{product.description}</p>
              </div>
              <div className="mt-4 flex justify-between items-center">
                <span className="text-xl md:text-2xl font-black text-blue-600">₱{product.price.toFixed(2)}</span>
                <span className="bg-blue-50 text-blue-600 p-2 rounded-full">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cart Sidebar */}
      <div id="your-order" className="w-full lg:w-96 bg-white shadow-2xl flex flex-col border-t lg:border-t-0 lg:border-l border-gray-200">
        <div className="p-4 md:p-6 border-b border-gray-100">
          <h2 className="text-xl md:text-2xl font-bold text-gray-800">Your Order</h2>
        </div>

        <div className="max-h-[40vh] lg:max-h-none lg:flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="h-32 lg:h-full flex flex-col items-center justify-center text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 md:h-16 md:w-16 mb-2 md:mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <p className="text-sm md:text-base">Your cart is empty</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="flex justify-between items-center bg-gray-50 p-3 md:p-4 rounded-xl">
                <div>
                  <h4 className="font-bold text-gray-800 text-sm md:text-base">{item.name}</h4>
                  <p className="text-xs md:text-sm text-gray-500">x{item.quantity} - ₱{(item.price * item.quantity).toFixed(2)}</p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); removeFromCart(item.id); }}
                  className="text-red-500 p-2 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 md:h-5 md:w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>

        <div className="p-4 md:p-6 border-t border-gray-100 bg-gray-50 sticky bottom-0">
          <div className="flex justify-between text-xl md:text-2xl font-black text-gray-900 mb-4 md:mb-6">
            <span>Total</span>
            <span>₱{total.toFixed(2)}</span>
          </div>
          <button
            disabled={cart.length === 0}
            onClick={() => setIsCheckingOut(true)}
            className="w-full bg-green-600 text-white py-4 md:py-5 rounded-2xl text-lg md:text-xl font-bold hover:bg-green-700 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-green-100"
          >
            Checkout
          </button>
        </div>
      </div>

      {/* Checkout Modal */}
      {isCheckingOut && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-2 md:p-4 z-50">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl overflow-y-auto max-h-[95vh]">
            <h2 className="text-2xl md:text-3xl font-bold mb-1 md:mb-2">Insert Cash</h2>
            <p className="text-gray-500 mb-6 md:mb-8 text-base md:text-lg">Total amount due: <span className="font-bold text-gray-900">₱{total.toFixed(2)}</span></p>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 gap-3 md:gap-4 mb-6 md:mb-8">
              {[1, 5, 10, 20, 50, 100].map((amount) => (
                <button
                  key={amount}
                  onClick={() => setCashReceived((prev) => prev + amount)}
                  className="bg-gray-100 py-3 md:py-4 rounded-2xl text-lg md:text-xl font-bold hover:bg-blue-50 hover:text-blue-600 transition-colors border-2 border-transparent hover:border-blue-200"
                >
                  ₱{amount}
                </button>
              ))}
            </div>

            <div className="bg-blue-50 p-4 md:p-6 rounded-2xl mb-6 md:mb-8">
              <div className="flex justify-between text-base md:text-lg text-blue-700 mb-2">
                <span>Cash Inserted</span>
                <span className="font-bold">₱{cashReceived.toFixed(2)}</span>
              </div>
              {cashReceived >= total && (
                <div className="flex justify-between text-base md:text-lg text-green-700 font-bold border-t border-blue-100 pt-2">
                  <span>Change to return</span>
                  <span>₱{(cashReceived - total).toFixed(2)}</span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
              <button
                onClick={() => { setIsCheckingOut(false); setCashReceived(0); }}
                className="order-2 sm:order-1 flex-1 py-3 md:py-4 text-gray-500 font-bold text-base md:text-lg hover:bg-gray-100 rounded-2xl transition-colors"
              >
                Cancel
              </button>
              <button
                disabled={cashReceived < total}
                onClick={handleCheckout}
                className="order-1 sm:order-2 flex-[2] bg-blue-600 text-white py-3 md:py-4 rounded-2xl text-lg md:text-xl font-bold hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50 shadow-lg shadow-blue-100"
              >
                Complete Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
