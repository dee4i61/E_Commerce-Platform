// services/staffService.js
export async function getAllStaff() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/staff/all-staff`, {
      method: 'GET',
      credentials: 'include', // if the route requires cookies for authentication
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to fetch staff');
    }

    return data;
  } catch (error) {
    console.error('getAllStaff error:', error.message);
    throw error;
  }
}


export async function registerEmployee({
  name,
  email,
  phone,
  address,
  role,
  permission,
  profileImage, // should be a File object
}) {
  try {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    formData.append('phone', phone);
    formData.append('address', address);
    formData.append('role', role);

    // Append permissions correctly (backend expects an array or single string)
    if (Array.isArray(permission)) {
      permission.forEach((perm) => formData.append('permission', perm));
    } else if (permission) {
      formData.append('permission', permission);
    }

    // Append profile image (required)
    if (profileImage) {
      formData.append('profile', profileImage);
    }

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/staff/register`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Registration failed');
    }

    return data;
  } catch (error) {
    console.error('registerAdminOrEmployee error:', error.message);
    throw error;
  }
}



// services/staffService.js

export async function updateStaffBySuperadmin(id, updateFields) {
  console.log("update Fields::",updateFields)
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/staff/profile/update/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies if authentication is required
      body: JSON.stringify(updateFields),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to update staff profile');
    }

    return data;
  } catch (error) {
    console.error('updateStaffBySuperadmin error:', error.message);
    throw error;
  }
}


export async function changePassword(passwordData) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/staff/reset-password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies if authentication is required
      body: JSON.stringify({
          oldPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to update Password');
    }

    return data;
  } catch (error) {
    console.error('update Password error:', error.message);
    throw error;
  }
}



// services/staffService.js

export async function assignPermission(userId, permissions) {
 
  try {
    
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/staff/permission`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies if authentication is required
      body: JSON.stringify({ userId, permissions }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to assign permissions');
    }

    return data;
  } catch (error) {
    console.error('assignPermission error:', error.message);
    throw error;
  }
}
