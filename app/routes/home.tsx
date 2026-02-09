import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import type { Product, CartItem } from "../lib/types";
import { ProductCard } from "../components/ProductCard";
import { AddToCart } from "../components/AddToCart";
import { InsertCashModal } from "../components/InsertCashModal";
import { Receipt } from "../components/Receipt";

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [diningOption, setDiningOption] = useState<"dine-in" | "takeaway">("dine-in");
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

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === productId) {
          const newQuantity = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQuantity };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
    setDiningOption("dine-in");
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = async () => {
    if (cashReceived < total) {
      alert("Insufficient cash!");
      return;
    }

    const change = cashReceived - total;
    const orderNumber = Math.floor(Math.random() * 900) + 100; // Generate a random 3-digit order number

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

    setLastTransaction({ 
      ...transaction, 
      items: cart, 
      dining_option: diningOption,
      order_number: orderNumber 
    });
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
    return <Receipt lastTransaction={lastTransaction} onReset={reset} />;
  }

  return (
    <div className="min-h-full bg-gray-50 flex flex-col lg:flex-row">
      {/* Product Selection */}
      <div className="flex-1 p-4 md:p-6 overflow-y-auto">
        <header className="mb-6 md:mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900">Digital Menu</h1>
            <p className="text-gray-500 text-base md:text-lg">Select items to add to your order</p>
          </div>
          {cart.length > 0 && (
            <button 
              onClick={() => document.getElementById('add-to-cart')?.scrollIntoView({ behavior: 'smooth' })}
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
            <ProductCard 
              key={product.id} 
              product={product} 
              onAddToCart={addToCart} 
            />
          ))}
        </div>
      </div>

      <AddToCart 
        cart={cart} 
        onRemoveFromCart={removeFromCart} 
        onUpdateQuantity={updateQuantity}
        onClearCart={clearCart}
        diningOption={diningOption}
        onDiningOptionChange={setDiningOption}
        onCheckout={() => setIsCheckingOut(true)} 
        total={total} 
      />

      {isCheckingOut && (
        <InsertCashModal 
          total={total} 
          cashReceived={cashReceived} 
          onAddCash={(amount) => setCashReceived((prev) => prev + amount)} 
          onCancel={() => { setIsCheckingOut(false); setCashReceived(0); }} 
          onComplete={handleCheckout} 
        />
      )}
    </div>
  );
}
