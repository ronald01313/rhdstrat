import type { CartItem } from "../lib/types";

interface AddToCartProps {
  cart: CartItem[];
  onRemoveFromCart: (productId: string) => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onClearCart: () => void;
  diningOption: "dine-in" | "takeaway";
  onDiningOptionChange: (option: "dine-in" | "takeaway") => void;
  onCheckout: () => void;
  total: number;
}

export function AddToCart({ 
  cart, 
  onRemoveFromCart, 
  onUpdateQuantity,
  onClearCart,
  diningOption,
  onDiningOptionChange,
  onCheckout, 
  total 
}: AddToCartProps) {
  return (
    <div id="add-to-cart" className="w-full lg:w-96 bg-white shadow-2xl flex flex-col border-t lg:border-t-0 lg:border-l border-gray-200">
      <div className="p-4 md:p-6 border-b border-gray-100 flex justify-between items-center">
        <h2 className="text-xl md:text-2xl font-bold text-gray-800">Add to cart</h2>
        {cart.length > 0 && (
          <button 
            onClick={onClearCart}
            className="text-xs font-bold text-red-500 hover:text-red-700 uppercase tracking-wider"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Dining Options */}
      <div className="p-4 md:p-6 bg-gray-50 border-b border-gray-100">
        <div className="flex bg-white rounded-xl p-1 shadow-sm border border-gray-100">
          <button
            onClick={() => onDiningOptionChange("dine-in")}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${
              diningOption === "dine-in" 
                ? "bg-blue-600 text-white shadow-md" 
                : "text-gray-500 hover:bg-gray-50"
            }`}
          >
            Dine-in
          </button>
          <button
            onClick={() => onDiningOptionChange("takeaway")}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${
              diningOption === "takeaway" 
                ? "bg-blue-600 text-white shadow-md" 
                : "text-gray-500 hover:bg-gray-50"
            }`}
          >
            Takeaway
          </button>
        </div>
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
            <div key={item.id} className="flex flex-col bg-gray-50 p-3 md:p-4 rounded-xl border border-gray-100">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-bold text-gray-800 text-sm md:text-base">{item.name}</h4>
                  <p className="text-xs md:text-sm text-blue-600 font-bold">₱{item.price.toFixed(2)}</p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); onRemoveFromCart(item.id); }}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
              
              <div className="flex justify-between items-center">
                <div className="flex items-center bg-white rounded-lg border border-gray-200 p-1">
                  <button 
                    onClick={() => onUpdateQuantity(item.id, -1)}
                    className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-bold text-gray-800 text-sm">{item.quantity}</span>
                  <button 
                    onClick={() => onUpdateQuantity(item.id, 1)}
                    className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                  >
                    +
                  </button>
                </div>
                <p className="font-black text-gray-900 text-sm md:text-base">₱{(item.price * item.quantity).toFixed(2)}</p>
              </div>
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
          onClick={onCheckout}
          className="w-full bg-green-600 text-white py-4 md:py-5 rounded-2xl text-lg md:text-xl font-bold hover:bg-green-700 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-green-100"
        >
          Checkout
        </button>
      </div>
    </div>
  );
}
