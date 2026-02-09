interface InsertCashModalProps {
  total: number;
  cashReceived: number;
  onAddCash: (amount: number) => void;
  onCancel: () => void;
  onComplete: () => void;
}

export function InsertCashModal({ total, cashReceived, onAddCash, onCancel, onComplete }: InsertCashModalProps) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-2 md:p-4 z-50">
      <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl overflow-y-auto max-h-[95vh]">
        <h2 className="text-2xl md:text-3xl font-bold mb-1 md:mb-2 text-gray-900">Insert Cash</h2>
        <p className="text-gray-500 mb-6 md:mb-8 text-base md:text-lg">Total amount due: <span className="font-bold text-gray-900">₱{total.toFixed(2)}</span></p>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 gap-3 md:gap-4 mb-6 md:mb-8">
          {[1, 5, 10, 20, 50, 100].map((amount) => (
            <button
              key={amount}
              onClick={() => onAddCash(amount)}
              className="bg-gray-100 py-3 md:py-4 rounded-2xl text-lg md:text-xl font-bold text-gray-900 hover:bg-blue-50 hover:text-blue-600 transition-colors border-2 border-transparent hover:border-blue-200"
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
            onClick={onCancel}
            className="order-2 sm:order-1 flex-1 py-3 md:py-4 text-gray-500 font-bold text-base md:text-lg hover:bg-gray-100 rounded-2xl transition-colors"
          >
            Cancel
          </button>
          <button
            disabled={cashReceived < total}
            onClick={onComplete}
            className="order-1 sm:order-2 flex-[2] bg-blue-600 text-white py-3 md:py-4 rounded-2xl text-lg md:text-xl font-bold hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50 shadow-lg shadow-blue-100"
          >
            Complete Payment
          </button>
        </div>
      </div>
    </div>
  );
}
