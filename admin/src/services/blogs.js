// services/blogService.js
export async function getAllBlogs() {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/blog/all`, 
      {
        method: "GET",
      }
    );

    if (res.status === 404) {
      return []; 
    }
    if (!res.ok) {
      const { message } = await res.json();
      throw new Error(message || "Failed to fetch blogs");
    }

    const blogs  = await res.json();
    return blogs; 
  } catch (error) {
    console.error("getAllBlogs error:", error.message);
    throw error; 
  }
}


// services/blogService.js
export async function createBlog({ title, description, tags = '', imageFile=null , metaTitle='', metaDescription='',customUrl='' }) {
  try {
   
    const formData = new FormData();
    formData.append('title', title);
    formData.append('metaTitle', metaTitle);
    formData.append('metaDescription', metaDescription);
    formData.append('customUrl', customUrl);
    formData.append('description', description);
    if (tags) formData.append('tags', tags); // comma-separated string
    if (imageFile) formData.append('image', imageFile); // key should match `req.file`
     console.log("formdata::",formData)

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/blog/create`, {
      method: 'POST',
      body: formData,
      credentials: 'include', // to send cookies if the route is protected
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to create blog');
    }

    return data; // return created blog
  } catch (error) {
    console.error('createBlog error:', error.message);
    throw error;
  }
}


export const updateBlogById = async (id, blogData) => {
  try {
    const formData = new FormData();
    
    // Append text fields
    formData.append('title', blogData.title);
    formData.append('description', blogData.description);
    formData.append('tags', blogData.tags);
    formData.append('metaTitle', blogData.metaTitle || '');
    formData.append('metaDescription', blogData.metaDescription || '');
    formData.append('customUrl', blogData.customUrl || '');
    
    // Append image if exists
    if (blogData.imageFile) {
      formData.append('image', blogData.imageFile);
    }

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/blog/update/${id}`, {
      method: 'PUT',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to update blog');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Update blog error:', error);
    throw error;
  }
};

export const deleteBlogById = async (id) => {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/blog/delete/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to delete blog');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Delete blog error:', error);
    throw error;
  }
};



export async function uploadMultipleBlogImages({ imageFiles = [] }) {
  console.log("iamgefiel::",imageFiles)
  try {
    if (imageFiles.length === 0) {
      throw new Error('No image files provided.');
    }

    const formData = new FormData();
    imageFiles.forEach((file) => {
      formData.append('images', file); // key should match backend multer config
    });

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/blog/add-images`, {
      method: 'PUT',
      body: formData,
      credentials: 'include', // if cookies are needed for auth
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to upload images');
    }

    return data; // { message: '...', images: ['url1', 'url2', ...] }
  } catch (error) {
    console.error('uploadMultipleBlogImages error:', error.message);
    throw error;
  }
}

