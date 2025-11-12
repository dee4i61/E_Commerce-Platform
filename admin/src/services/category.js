// services/categoryService.js
export async function addCategory({ title, imageFile }) {

  try {
    if(!imageFile){
      return
    }
    const formData = new FormData();
    formData.append("title", title);
    if (imageFile) {
      formData.append("image", imageFile); // Backend expects req.file
    }

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/category/add`, {
      method: "POST",
      credentials: "include", // For sending cookies (like tokens/session)
      body: formData, // Don't set Content-Type, browser handles it with boundary
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to add category");
    }

    return data.category; // Returns the newly created category
  } catch (error) {
    console.error("addCategory error:", error.message);
    throw error;
  }
}


export async function updateCategory(id, updateData, image) {

  try {
    const formData = new FormData();

    // Append updateData fields
    for (const key in updateData) {
      if (updateData[key] !== undefined && updateData[key] !== null) {
        formData.append(key, updateData[key]);
      }
    }

    // Append image if provided
    if (image) {
      formData.append('image', image);
    }

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/category/update-category/${id}`, {
      method: 'PUT', // or 'PATCH'
      credentials: 'include',
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to update category');
    }

    return data;
  } catch (error) {
    throw new Error(error.message);
  }
}



export async function toggleCategoryActive(id) {
  console.log(id)
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/category/delete-category/${id}`, {
      method: 'DELETE', 
      credentials: 'include', 
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to update category status');
    }

    return data;
  } catch (error) {
    throw new Error(error.message);
  }
}