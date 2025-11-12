export async function getAllQueries() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/query/all`, {
    method: 'GET',
    credentials: 'include', 
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Failed to fetch queries');
  }

  return data;
}



export async function respondToQuery(queryId, resMessage) {
  if (!resMessage || typeof resMessage !== 'string') {
    throw new Error('Response message is required');
  }

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/query/respond/${queryId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // sends auth cookie
    body: JSON.stringify({ res_message: resMessage }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Failed to respond to query');
  }

  return data.query;
}
