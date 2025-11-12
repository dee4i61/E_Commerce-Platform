export async function fetchAllProducts({  page
  , search, category, limit = 50 }) {
  try {
    console.log('category', category);
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/product/adminproducts?page=${page}&search=${search}&category=${category}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch products');
    }

    return data;
  } catch (error) {
    console.error('Error in fetchAllProducts service:', error);
    throw error;
  }
}

export async function fetchAllProductsWithoutFilter() {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/product/all`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch products');
    }

    return data;
  } catch (error) {
    console.error('Error in fetchAllProductsWithoutFilter service:', error);
    throw error;
  }
}

export async function fetchProductbyId(id) {
 
  try {
    
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/product/${id}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch product by ID');
    }

    return data;
  } catch (error) {
    console.error('Error in fetchProductbyID service:', error);
    throw error;
  }
}



export async function fetchAllActiveCategory() {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/category/active-all`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch categories');
    }

    return data;
  } catch (error) {
    console.error('Error in fetchAllCategories service:', error);
    throw error;
  }
}

export async function fetchAllCategory() {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/category`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', 
        
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch categories');
    }

    return data;
  } catch (error) {
    console.error('Error in fetchAllCategories service:', error);
    throw error;
  }
}


export async function deleteProductById(productId) {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/product/main-product/${productId}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', 
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to delete product');
    }

    return data;
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
}


export async function updateMainProductById(mainProductId, updateData) {

  if (
    Array.isArray(updateData.faq) &&
    updateData.faq.length === 1 &&
    updateData.faq[0].question === "" &&
    updateData.faq[0].answer === ""
  ) {
    updateData.faq = []
  }

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/product/main-product/${mainProductId}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', 
        body: JSON.stringify(updateData),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to update main product');
    }

    return data;
  } catch (error) {
    console.error('Error updating main product:', error);
    throw error;
  }
}


export async function updateSubProductById(mainProductId, subProductId, updateData) {
  console.log("updateData::",updateData)
  try {
    const formData = new FormData();

   
   
    

    // Append form fields
    if (updateData.subtitle) formData.append('subtitle', updateData.subtitle);
    if (updateData.mrp) formData.append('mrp', updateData.mrp);
    if (updateData.tax) formData.append('tax', updateData.tax);
    if (updateData.saleingPrice) formData.append('saleingPrice', updateData.saleingPrice);
    if(updateData.isActive == false ||updateData.isActive == true) formData.append('isActive', updateData.isActive);

    if (updateData.keywords && Array.isArray(updateData.keywords)) {
      updateData.keywords.forEach(keyword => formData.append('keywords', keyword));
    }
  
    // Append files
    updateData.images?.forEach(file => {
      formData.append('images', file);
    });

  console.log('FormData:', formData);
     

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/product/sub-product/${mainProductId}/${subProductId}`,
      {
        method: 'PUT',
        body: formData, 
        credentials: 'include', 
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to update sub-product');
    }

    return data;
  } catch (error) {
    console.error('Error updating sub-product:', error);
    throw error;
  }
}


export async function addSubProductToMain(mainProductId, subProductData) {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/product/sub-product-tomain/${mainProductId}`, {
      method: 'POST',
      body: subProductData,
      credentials: 'include', 
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error in addSubProductToMain:', error);
    throw error;
  }
}


export async function addMainProduct(productData) {
  console.log("main product::", productData)
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/product/main-product`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', 
      body: JSON.stringify(productData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to create main product');
    }

    return data;
  } catch (error) {
    throw new Error(error);
  }
}



export async function deleteSubProductImage(subProductId, publicId) {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/product/subproduct/image/${subProductId}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', 
        body: JSON.stringify({ public_id: publicId }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to delete subproduct image');
    }

    return data;
  } catch (error) {
    console.error('Error deleting subproduct image:', error);
    throw error;
  }
}




export async function importMainProducts(file) {
  if (!file) throw new Error("No file selected");

  const formData = new FormData();
  formData.append("file", file); 

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE_URL}/product/bulk-upload`,
    {
      method: "POST",
      body: formData,
      credentials: "include", // include cookies/session if backend is auth-protected
    }
  );

  const data = await response.json();

  if (!response.ok || data.success === false) {
    throw new Error(data.error || data.message || "Failed to import main products");
  }

  return data; // { success: true, message: "...", skipped: [...] }
}


export async function importSubProducts(file) {
  if (!file) {
    throw new Error("No file selected");
  }

  const formData = new FormData();
  formData.append("subfile", file); 

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE_URL}/product/bulk-sub-upload`, 
    {
      method: "POST",
      body: formData,
      credentials: "include", 
    }
  );

  const data = await response.json();

  if (!response.ok || data.success === false) {
    throw new Error(data.error || data.message || "Failed to import sub-products");
  }

  return data; 
}


