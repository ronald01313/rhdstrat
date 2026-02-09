import type { Product } from "../lib/types";

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (
    <div
      onClick={() => onAddToCart(product)}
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
  );
}
