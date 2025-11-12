export async function updateProfile(profileData) {
  try {
    const formData = new FormData();

    // Append regular fields
    if (profileData.name) formData.append('name', profileData.name);
    if (profileData.email) formData.append('email', profileData.email);
    if (profileData.phone) formData.append('phone', profileData.phone);
    if (profileData.address) formData.append('address', profileData.address);
    // Append image if provided
    if (profileData.image instanceof File) {
      formData.append('profile', profileData.image); // key must match multer field name
    }

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/staff/employee/update`, {
      method: 'PUT',
      body: formData,
      credentials: 'include', // required to send cookie for auth
    });

    const data = await res.json();
    console.log('Profile update response:', data);

    if (!res.ok) {
      throw new Error(data.message || 'Profile update failed');
    }

    return data;
  } catch (error) {
    console.error('Update profile failed:', error.message);
    throw error;
  }
}
