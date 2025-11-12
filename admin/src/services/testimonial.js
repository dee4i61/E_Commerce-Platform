// services/testimonial.js

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export const createTestimonialService = async (testimonialData) => {
  try {
    const response = await fetch(`${BASE_URL}/testimonials/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: 'include',
      body: JSON.stringify(testimonialData),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Failed to create testimonial: ${response.status} - ${text}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error creating testimonial:", error);
    throw error;
  }
};

export const getAllTestimonialsService = async () => {
  try {
    const response = await fetch(`${BASE_URL}/testimonials/all`);
    
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Failed to get testimonials: ${response.status} - ${text}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching testimonials:", error);
    throw error;
  }
};

export const getTestimonialByIdService = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/testimonials/${id}`);

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Failed to get testimonial by ID: ${response.status} - ${text}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching testimonial by ID:", error);
    throw error;
  }
};

export const deleteTestimonialByIdService = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/testimonials/delete/${id}`, {
      method: "DELETE",
      credentials: 'include'
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Failed to delete testimonial: ${response.status} - ${text}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error deleting testimonial:", error);
    throw error;
  }
};

export const updateTestimonialByIdService = async (id, updatedData) => {
  try {
    const response = await fetch(`${BASE_URL}/testimonials/update/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updatedData),
      credentials: "include",
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Failed to update testimonial: ${response.status} - ${text}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error updating testimonial:", error);
    throw error;
  }
};

