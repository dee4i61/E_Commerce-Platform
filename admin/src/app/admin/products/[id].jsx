
// 5. pages/products/[id].jsx
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

export default function ProductDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [product, setProduct] = useState(null);

  useEffect(() => {
    // Normally you'd fetch product from backend or context
    const localProducts = JSON.parse(localStorage.getItem("products") || "[]");
    const found = localProducts.find((p) => p.id == id);
    if (found) setProduct(found);
  }, [id]);

  if (!product) return <div className="p-6">Product not found.</div>;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold">{product.name}</h1>
      <p className="text-lg text-gray-600">${product.price}</p>
      <p className="text-sm text-gray-500">Type: {product.type}</p>
      <p className="text-sm text-gray-500">Stock: {product.stock}</p>
      <p className="text-md text-gray-700 mt-4">{product.description}</p>
    </div>
  );
}
