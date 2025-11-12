export async function getCompanyProfile() {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/company/get`, {
      method: 'GET',
      credentials: 'include', // include cookies (if using auth)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch company profile');
    }

    return data;
  } catch (error) {
    throw new Error(error.message);
  }
}

export async function addCompanyProfile(profileData) {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/company/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // to send cookies (auth/session)
      body: JSON.stringify(profileData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to create company profile');
    }

    return data;
  } catch (error) {
    throw new Error(error.message);
  }
}


export async function updateCompanyProfile(id, updateData) {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/company/update/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // include auth cookies
      body: JSON.stringify(updateData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to update company profile');
    }

    return data;
  } catch (error) {
    throw new Error(error.message);
  }
}
