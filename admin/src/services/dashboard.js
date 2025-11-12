

function toDateString(date) {
  const d = new Date(date);
  if (isNaN(d)) throw new Error('Invalid date');
  return d.toISOString().split('T')[0]; // Formats as YYYY-MM-DD
}


export async function getDashboardData(params = {}) {
  const { startDate, endDate } = params;

  const qs = new URLSearchParams();

  if (startDate) qs.append('startDate', toDateString(startDate));
  if (endDate) qs.append('endDate', toDateString(endDate));

  // Adjust the path (`/dashboard`) to match your actual backend route if needed.
  const url = `${process.env.NEXT_PUBLIC_API_BASE_URL}/admin-dashboard${qs.toString() ? `?${qs}` : ''}`;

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
      throw new Error(data.error || data.message || 'Failed to fetch dashboard data');
    }

    console.log("data::",data)

    return data;
  } catch (error) {
    throw new Error(error.message || 'Network error');
  }
}
