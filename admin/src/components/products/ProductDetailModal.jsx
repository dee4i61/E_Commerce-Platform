import React, { useState } from 'react';
import { 
  X, 
  Package, 
  Edit2, 
  Trash2, 
  Eye, 
  ChevronLeft, 
  ChevronRight,
  Star,
  Tag,
  Calendar,
  User,
  MapPin,
  Phone,
  Mail,
  Globe,
  Image as ImageIcon,
  ListCheck,
  ShieldBan,
  ShieldCheck
} from 'lucide-react';


const ProductDetailModal = ({ product, isOpen, onClose, onEdit, onDelete }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(0);

  

  if (!isOpen || !product) return null;

  // Get all images from product and variants
  const getAllImages = () => {
    let allImages = [];
    
    // Add main product images
    if (product.image && product.image.length > 0) {
      allImages = [...allImages, ...product.image];
    }
    
    // Add variant images
    if (product.subproduct && product.subproduct.length > 0) {
      product.subproduct.forEach(variant => {
        if (variant.image && variant.image.length > 0) {
          allImages = [...allImages, ...variant.image];
        }
      });
    }
    
    return allImages;
  };

  const allImages = getAllImages();

  const nextImage = () => {
    if (allImages.length > 0) {
      setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
    }
  };

  const prevImage = () => {
    if (allImages.length > 0) {
      setCurrentImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const ImageGallery = () => (
    <div className="relative">
      <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
        {allImages.length > 0 ? (
          <>
            <img
              src={allImages[currentImageIndex]?.url}
              alt={product.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            <div className="hidden w-full h-full items-center justify-center bg-gray-100">
              <ImageIcon className="w-16 h-16 text-gray-400" />
            </div>
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-16 h-16 text-gray-400" />
          </div>
        )}
        
        {/* Navigation arrows */}
        {allImages.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
        
        {/* Image counter */}
        {allImages.length > 1 && (
          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
            {currentImageIndex + 1} / {allImages.length}
          </div>
        )}
      </div>
      
      {/* Thumbnail strip */}
      {allImages.length > 1 && (
        <div className="flex space-x-2 mt-4 overflow-x-auto pb-2">
          {allImages.map((image, index) => (
            <button
              key={index}
              onClick={() => setCurrentImageIndex(index)}
              className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                index === currentImageIndex ? 'border-blue-500' : 'border-gray-200'
              }`}
            >
              <img
                src={image.url}
                alt={`${product.title} ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );

  

  return (
    <>
    <div className="fixed inset-0 z-50 bg-black/50">
      <div className="flex items-center justify-center min-h-screen px-4 text-center sm:block sm:p-0">
       

        {/* Modal panel */}
        <div className="inline-block align-bottom rounded-lg bg-white text-left overflow-scroll shadow-xl transform transition-all w-[80vw] h-[96vh] mt-[2vh]">
          {/* Header */}
          <div className="bg-white px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Package className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-semibold text-gray-900">Product Details</h2>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onEdit(product.customUrl)}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 transition-colors"
                >
                  <Edit2 className="w-4 h-4 mr-1" />
                  Edit
                </button>
                <button
                  onClick={() => onDelete(product._id)}
                  className="inline-flex items-center gap-2 px-3 py-2 border border-transparent text-sm font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 transition-colors"
                >
                  {product.isActive ? 'Deactivate' : 'Activate'}
                  {product.isActive ? <ShieldBan className="w-4 h-4" /> : <ShieldCheck className='w-4 h-4' />}
                  
                </button>
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="bg-white px-6 py-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column - Images */}
              <div>
                <ImageGallery />
              </div>

              {/* Right Column - Product Info */}
              <div className="space-y-6">
                {/* Basic Info */}
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h1 className="text-2xl font-bold text-gray-900 mb-2">{product.title}</h1>
                      <p className="text-sm text-gray-500 mb-3">SKU: {product.sku}</p>
                    </div>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                      product.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {product.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  {/* Category */}
                  <div className="flex items-center space-x-2 mb-4">
                    <Tag className="w-4 h-4 text-gray-400" />
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                      {product.category?.title || 'Uncategorized'}
                    </span>
                  </div>

                  {/* Price Range */}
                  <div className="mb-6">
                    <div className="flex items-baseline space-x-2">
                      <span className="text-3xl font-bold text-gray-900">₹{product.minPrice}</span>
                      {product.minPrice !== product.maxPrice && (
                        <>
                          <span className="text-xl text-gray-500">-</span>
                          <span className="text-3xl font-bold text-gray-900">₹{product.maxPrice}</span>
                        </>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      {product.subproduct?.length || 0} variant{(product.subproduct?.length || 0) !== 1 ? 's' : ''} available
                    </p>
                  </div>

                  {/* Description */}
                  {product.description && (
                    <div className="mb-6">
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Description</h3>
                      <p className="text-gray-600 leading-relaxed">{product.description}</p>
                    </div>
                  )}

                  {/* Metadata */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    {product.createdAt && (
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Created: {formatDate(product.createdAt)}</span>
                      </div>
                    )}
                    {product.updatedAt && (
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Updated: {formatDate(product.updatedAt)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Product Variants */}
            {product.subproduct && product.subproduct.length > 0 && (
              <div className="mt-8 pt-8 border-t border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Product Variants ({product.subproduct.length})
                </h3>
                
                {/* Variant Navigation */}
                <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
                  {product.subproduct.map((variant, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedVariant(index)}
                      className={`flex-shrink-0 px-4 py-2 rounded-lg border-2 transition-all ${
                        index === selectedVariant 
                          ? 'border-blue-500 bg-blue-50 text-blue-700' 
                          : 'border-gray-200 text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      {variant.subtitle}
                    </button>
                  ))}
                </div>

                {/* Selected Variant Details */}
                {product.subproduct[selectedVariant] && (
                  <div className="bg-gray-50 rounded-lg p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Variant Images */}
                      {product.subproduct[selectedVariant].image && 
                       product.subproduct[selectedVariant].image.length > 0 && (
                        <div>
                          <h4 className="font-medium text-gray-900 mb-3">Variant Images</h4>
                          <div className="grid grid-cols-3 gap-2">
                            {product.subproduct[selectedVariant].image.map((img, imgIndex) => (
                              <img
                                key={imgIndex}
                                src={img.url}
                                alt={`${product.subproduct[selectedVariant].size} ${imgIndex + 1}`}
                                className="w-full h-20 object-cover rounded-lg border border-gray-200"
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Variant Info */}
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3">Variant Details</h4>
                        <div className="space-y-3">
                          <div>
                            <span className="text-sm font-medium text-gray-500">Size:</span>
                            <span className="ml-2 text-gray-900">{product.subproduct[selectedVariant].subtitle}</span>
                          </div>
                           <div>
                            <span className="text-sm font-medium text-gray-500">MRP:</span>
                            <span className="ml-2 text-md font-semibold text-gray-500">₹{product.subproduct[selectedVariant].mrp}</span>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-500">Saleing Price:</span>
                            <span className="ml-2 text-lg font-semibold text-gray-900">₹{product.subproduct[selectedVariant].saleingPrice}</span>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-500">Tax:</span>
                            <span className="ml-2 text-lg font-semibold text-gray-900">{product.subproduct[selectedVariant].tax}%</span>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-500">Discount:</span>
                            <span className="ml-2 text-lg font-semibold text-gray-900">{product.subproduct[selectedVariant].discount}%</span>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-500">OrderCount:</span>
                            <span className="ml-2 text-lg font-semibold text-gray-900">{product.subproduct[selectedVariant].orderCount}</span>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-500">SKU:</span>
                            <span className="ml-2 text-md font-medium text-gray-900">{product.subproduct[selectedVariant].sku}</span>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-500">keywords:</span>
                            {product.subproduct[selectedVariant].keywords.map((key)=>{
                                return(
                                    <span key={key} className="ml-2 inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium mr-1">
                                        {key}
                                    </span>
                                )
                            })}
                          </div>
                          
                          
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
              {/* Related Products */}
            {product.relatedProducts && product.relatedProducts.length > 0 && (
              <div className="mt-8 pt-8 border-t border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Related Products ({product.relatedProducts.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {product.relatedProducts.map((relatedProduct) => (
                    <div key={relatedProduct._id} className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                      {/* Product Image */}
                      <div className="aspect-square bg-gray-100 relative">
                        {relatedProduct.subProductId.image && relatedProduct.subProductId.image.length > 0 ? (
                          <>
                            <img
                              src={relatedProduct.subProductId.image[0].url}
                              alt={relatedProduct.mainProductId.title}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                            <div className="hidden w-full h-full items-center justify-center bg-gray-100">
                              <Package className="w-12 h-12 text-gray-400" />
                            </div>
                          </>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-12 h-12 text-gray-400" />
                          </div>
                        )}
                        
                        {/* Discount Badge */}
                        {relatedProduct.subProductId.discount > 0 && (
                          <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                            {relatedProduct.subProductId.discount}% OFF
                          </div>
                        )}
                      </div>

                      {/* Product Info */}
                      <div className="p-4">
                        <h4 className="font-medium text-gray-900 text-sm mb-1 line-clamp-2">
                          {relatedProduct.mainProductId.title}
                        </h4>
                        <p className="text-xs text-gray-500 mb-2">
                          {relatedProduct.subProductId.subtitle}
                        </p>
                        
                        {/* Price */}
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="text-lg font-bold text-gray-900">
                            ₹{relatedProduct.subProductId.saleingPrice}
                          </span>
                          {relatedProduct.subProductId.discount > 0 && (
                            <span className="text-sm text-gray-500 line-through">
                              ₹{Math.round(relatedProduct.subProductId.saleingPrice / (1 - relatedProduct.subProductId.discount / 100))}
                            </span>
                          )}
                        </div>
                        
                        {/* SKU */}
                        <p className="text-xs text-gray-400 mb-3">
                          SKU: {relatedProduct.subProductId.sku}
                        </p>
                        
                        {/* Price Range for Main Product */}
                        <div className="text-xs text-gray-500">
                          Product Range: ₹{relatedProduct.mainProductId.minPrice} - ₹{relatedProduct.mainProductId.maxPrice}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Additional Product Details */}
            <div className="mt-8 pt-8 border-t border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Additional Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div>
                    <span className="text-sm font-medium text-gray-500">Product ID:</span>
                    <span className="ml-2 text-gray-900 font-mono text-sm">{product._id}</span>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">Total Variants:</span>
                    <span className="ml-2 text-gray-900">{product.subproduct?.length || 0}</span>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">Total Stock:</span>
                    <span className="ml-2 text-gray-900">
                      {product.subproduct?.reduce((total, variant) => total + (variant.quantity || 0), 0) || 0} units
                    </span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <span className="text-sm font-medium text-gray-500">Status:</span>
                    <span className={`ml-2 font-medium ${product.isActive ? 'text-green-600' : 'text-red-600'}`}>
                      {product.isActive ? 'Active & Visible' : 'Inactive & Hidden'}
                    </span>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">Category:</span>
                    <span className="ml-2 text-gray-900">{product.category?.title || 'Not categorized'}</span>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">Price Range:</span>
                    <span className="ml-2 text-gray-900">
                      ₹{product.minPrice} - ₹{product.maxPrice}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      
    </div>
   
    </>
    
  );
};

export default ProductDetailModal;