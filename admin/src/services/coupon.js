
export async function getAllCoupons(params = {}) {
  const {
    code,
    category,
    discountType,
    isExpiry,
    startDate,
    endDate,
    page = 1,
    limit = 10,
  } = params;

  const qs = new URLSearchParams();

  if (code) qs.append('code', code.trim());
  if (category) qs.append('category', category);
  if (discountType) qs.append('discountType', discountType);
  if (isExpiry) qs.append('isExpiry', String(isExpiry));
  if (startDate) qs.append('startDate', toDateString(startDate));
  if (endDate) qs.append('endDate', toDateString(endDate));
  if (page) qs.append('page', String(page));
  if (limit) qs.append('limit', String(limit));

  const url = `${process.env.NEXT_PUBLIC_API_BASE_URL}/coupon/all${qs.toString() ? `?${qs}` : ''}`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch coupons');
    }

    return data;
  } catch (error) {
    throw new Error(error.message || 'Network error');
  }
}

/* Helper function to ensure ISO date format */
function toDateString(date) {
  return typeof date === 'string' ? date : date.toISOString();
}



export async function addCoupon(couponData) {
  console.log("data::",couponData)
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/coupon/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', 
      body: JSON.stringify(couponData),
    });

    const data = await response.json();
    console.log(data)

    if (!response.ok) {
      throw new Error(data.message || 'Failed to add coupon');
    }

    return data;
  } catch (error) {
    console.log("error", error)
    throw new Error(error.message);
  }
}



export async function toggleCouponActive(id , status) {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/coupon/update/${id}`, {
      method: 'PUT', // Assumes you're using PUT for update
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', 
      body: JSON.stringify(status),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to update coupon status');
    }

    return data;
  } catch (error) {
    throw new Error(error.message);
  }
}



export async function updateCoupon(id, updatedData) {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/coupon/update/${id}`, {
      method: 'PUT', // Assumes you're using PUT for update
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', 
      body: JSON.stringify(updatedData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to update coupon');
    }

    return data;
  } catch (error) {
    throw new Error(error.message);
  }
}

