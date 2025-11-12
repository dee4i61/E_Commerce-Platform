

export async function getAllReviews() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/review/all`, {
      method: 'GET',
      credentials: 'include', // include cookies for auth
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to fetch reviews');
    }

    return data;
  } catch (error) {
    console.error('getAllReviews error:', error.message);
    throw error;
  }
}



export async function deleteReview(id) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/review/delete/${id}`, {
      method: 'DELETE',
      credentials: 'include', // Include cookies for auth
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to delete review');
    }

    return data;
  } catch (error) {
    console.error('deleteReview error:', error.message);
    throw error;
  }
}
