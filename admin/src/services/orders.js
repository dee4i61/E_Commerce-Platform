export async function getAllOrders(params = {}) {
  const {
    page = 1,
    limit = 10,
    status,
    search,
    startDate,
    endDate
  } = params;



  // Build query string
  const qs = new URLSearchParams();

  qs.set('page', String(page));
  qs.set('limit', String(limit));

  if (status) qs.set('status', status);
  if (search) qs.set('customerIdentifier', search);
  if (startDate) qs.set('fromDate', startDate);
  if (endDate) qs.set('toDate', endDate);

  const url = `${process.env.NEXT_PUBLIC_API_BASE_URL}/order/admin?${qs.toString()}`;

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
      throw new Error(data.error || data.message || 'Failed to fetch orders');
    }

    return data; // contains: totalOrders, currentPage, totalPages, orders
  } catch (error) {
    console.error('Error fetching orders:', error);
    throw new Error(error.message || 'Network error');
  }
}

// Helper to format date with optional boundary (start or end of day)
function toISOStringDate(date, boundary = 'start') {
  const d = new Date(date);

  if (boundary === 'start') {
    d.setHours(0, 0, 0, 0);
  } else {
    d.setHours(23, 59, 59, 999);
  }

  return d.toISOString();
}




export async function getOrderById(orderId) {
  if (!orderId) {
    throw new Error('Order ID is required.');
  }

  const url = `${process.env.NEXT_PUBLIC_API_BASE_URL}/order/admin/${orderId}`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // important if using cookies for auth
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.message || 'Failed to fetch order');
    }

    return data.order; // Only returning the "order" object
  } catch (error) {
    console.error('Error fetching order by ID:', error);
    throw new Error(error.message || 'Network error');
  }
}






export async function updateOrderStatus(orderId, updateData) {
  const allowed = [
    'Pending',
    'Packed',
    'Shipped',
    'OutForDelivery',
    'Delivered',
    'Cancelled',
  ];
   if (!allowed.includes(updateData.status)) {
    throw new Error('Invalid status value');
  }
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/order/admin/update-status/${orderId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(updateData)
  });
  console.log('res', res)
  const data = await res.json();
   if (!res.ok) {
        throw new Error(data.error || 'Failed to update order status');
  }

  return data;  
  } catch (error) {
    console.log("error while updating status service:::",error)
    throw new Error(error || data?.message || 'Failed to update order status');
  }
}




export async function updateReturnStatus(orderId, payload) {
  const allowedActions = ['approve', 'picked_up', 'refunded', 'reject'];

  if (!allowedActions.includes(payload.action)) {
    throw new Error('Invalid return action');
  }



  if (payload.action === 'refunded') {
    const { refundAmount, refundMethod, refundTo } = payload;

    if (
      refundAmount == null ||
      isNaN(refundAmount) ||
      refundAmount <= 0 ||
      !refundMethod ||
      !refundTo
    ) {
      throw new Error('Refund details are required for the “refunded” action');
    }
  }

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE_URL}/order/admin/return/${orderId}`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(payload),
    }
  );

  const data = await res.json();


  if (!res.ok) {
    throw new Error(data.error || 'Failed to update return status');
  }

  return data;
}





export async function updateExchangeStatus(orderId, itemId, updateData) {
  const validActions = [
    'approved',
    'picked_up',
    'shipped',
    'outForDelivery',
    'delivered',
  ];

  if (!validActions.includes(updateData.action)) {
    throw new Error('Invalid exchange action.');
  }

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/order/admin/exchange/${orderId}/${itemId}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(updateData),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Failed to update exchange status.');
    }

    return data;
  } catch (err) {
    console.error('Exchange status update failed:', err);
    throw new Error(err.message || 'Something went wrong while updating exchange status.');
  }
}




export async function initiateRefund(orderId, refundData) {
  const validMethods = ['Account', 'UPI'];

  // Client-side validation
  if (!refundData?.method || !validMethods.includes(refundData.method)) {
    throw new Error("Invalid or missing refund method. Must be 'Account' or 'UPI'.");
  }

  if (!refundData?.refundTo || typeof refundData.refundTo !== 'string' || refundData.refundTo.trim().length < 4) {
    throw new Error("Invalid or missing 'refundTo' details.");
  }

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/order/admin/${orderId}/refund/initiate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(refundData),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Failed to initiate refund.');
    }

    return data;
  } catch (error) {
    console.error('Refund initiation error:', error);
    throw new Error(error.message || 'Something went wrong while initiating refund.');
  }
}


export async function completeRefund(orderId) {
  if (!orderId || typeof orderId !== 'string') {
    throw new Error('A valid order ID is required to complete the refund.');
  }

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/order/admin/${orderId}/refund/complete`,
      {
        method: 'PATCH', 
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      }
    );

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Failed to complete refund.');
    }

    return data;
  } catch (error) {
    console.error('Refund completion error:', error);
    throw new Error(error.message || 'Something went wrong while completing the refund.');
  }
}



export async function downloadLable(id) {
  const url = `${process.env.NEXT_PUBLIC_API_BASE_URL}/order/${id}`;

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
      throw new Error(data.error || data.message || 'Failed to fetch order');
    }

    return data; // contains: { success: true, data: formattedOrder }
  } catch (error) {
    console.error('Error fetching order by ID:', error);
    throw new Error(error.message || 'Network error');
  }
}



export async function trackOrder(orderId) {
  try {
    if (!orderId) {
      throw new Error("Order ID is required.");
    }

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/order/admin/track/${orderId}`, {
      method: 'GET',
      credentials: 'include', 
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Failed to track order");
    }

    return {
      success: true,
      data: data.data, // tracking result
      message: data.message,
    };
  } catch (error) {
    console.error("Track Order Error:", error.message);
    return {
      success: false,
      error: error.message,
    };
  }
}


export async function updateOrderAddress(orderId, addressData) {
  // Validate required parameters
  if (!orderId) {
    throw new Error('Order ID is required.');
  }

  const { shippingAddress, billingAddress } = addressData;

  // Validate that at least one address is provided
  if (!shippingAddress && !billingAddress) {
    throw new Error('Shipping or billing address is required.');
  }

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/order/${orderId}/address`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ shippingAddress, billingAddress }),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Failed to update order addresses.');
    }

    return data;
  } catch (err) {
    console.error('Order address update failed:', err);
    throw new Error(err.message || 'Something went wrong while updating order addresses.');
  }
}
