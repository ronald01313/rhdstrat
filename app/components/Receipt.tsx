interface ReceiptProps {
  lastTransaction: any;
  onReset: () => void;
}

export function Receipt({ lastTransaction, onReset }: ReceiptProps) {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-2 md:p-4">
      <div className="bg-white p-6 md:p-8 rounded-lg shadow-xl max-w-md w-full text-center">
        <div className="mb-6">
          <p className="text-gray-500 text-sm uppercase tracking-widest font-bold mb-1">Order Number</p>
          <h1 className="text-6xl font-black text-blue-600">#{lastTransaction.order_number}</h1>
          <div className="mt-2 inline-block px-4 py-1 bg-gray-100 rounded-full text-sm font-bold text-gray-600 uppercase">
            {lastTransaction.dining_option}
          </div>
        </div>

        <div className="border-t border-b py-4 my-4 text-left">
          <div className="mb-4 flex justify-between items-center text-xs text-gray-400 font-bold uppercase">
            <span>Item</span>
            <span>Total</span>
          </div>
          {lastTransaction.items.map((item: any) => (
            <div key={item.id} className="flex justify-between mb-2 text-sm md:text-base text-gray-800">
              <span className="font-medium">{item.name} <span className="text-gray-400">x{item.quantity}</span></span>
              <span className="font-bold">₱{(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="border-t pt-4 mt-4 font-bold text-sm md:text-base text-gray-900">
            <div className="flex justify-between text-lg md:text-xl mb-2">
              <span>Total Amount</span>
              <span className="text-blue-600">₱{lastTransaction.total_amount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-500 font-normal text-xs md:text-sm">
              <span>Cash Received</span>
              <span>₱{lastTransaction.cash_received.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-500 font-normal text-xs md:text-sm">
              <span>Change</span>
              <span>₱{lastTransaction.change_given.toFixed(2)}</span>
            </div>
          </div>
        </div>
        
        <p className="text-green-600 font-bold text-lg md:text-xl mb-6">Thank you for your order!</p>
        
        <button
          onClick={onReset}
          className="w-full bg-blue-600 text-white py-4 md:py-5 rounded-2xl text-xl md:text-2xl font-bold hover:bg-blue-700 active:scale-95 transition-all shadow-lg shadow-blue-100"
        >
          New Order
        </button>
      </div>
    </div>
  );
}
