// services/userService.js

export async function getAllUsersWithDetails() {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/staff/all-users-with-data`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials:'include'
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch users with details');
    }

    return data;
  } catch (error) {
    console.error('Error fetching users with details:', error);
    throw error;
  }
}
