export async function loginStaff({ email, password }) {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/staff/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', 
      body: JSON.stringify({ email, password }),
    });


    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Login failed');
    }

    return data; // contains: message, token, and user object
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
}


export async function logoutStaff() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/staff/logout`, {
    method: 'GET', 
    credentials: 'include',
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Failed to log out');
  }

  return data;
}


// services/userService.js

export async function getProfile() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/staff/profile`, {
      method: 'GET',
      credentials: 'include', // important to include cookies
    });

    const data = await res.json();


    if (res.status === 401) {
      // Silent fail for unauthorized
      return data;
    }

    // if (!res.ok) {
    //   throw new Error(data.message || 'Failed to fetch profile');
    // }

    return data;
  } catch (error) {
    if (error.message.includes('401')) return data; 
    else {
      console.error('Error fetching profile:', error);
      throw error;
    }
  }
}



export async function forgotStaffPassword(email) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/staff/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to send reset password email');
    }

    return data;
  } catch (error) {
    console.error('forgotStaffPassword error:', error.message);
    throw error;
  }
}





// services/authentication.js 
export async function resetStaffPassword({  token, password, confirmPassword}) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/staff/password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Token from the reset link query param
      
      },
      body: JSON.stringify({ token, password, confirmPassword }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to reset password');
    }

    return data;
  } catch (error) {
    console.error('resetStaffPassword error:', error.message);
    throw error;
  }
}


