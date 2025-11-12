
export async function getAllRFQs() {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/rfq`, // Adjust endpoint path if different
      {
        method: "GET",
      }
    );

    if (res.status === 404) {
      return [];
    }

    if (!res.ok) {
      const { message } = await res.json();
      throw new Error(message || "Failed to fetch RFQs");
    }

    const data = await res.json();
    return data || []; // Assuming the server returns { rfqs: [...] }
  } catch (error) {
    console.error("getAllRFQs error:", error.message);
    throw error;
  }
}


export async function adminRespondToRFQ(id, status) {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/rfq/admin-response/${id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // important if you're using cookies for auth
        body: JSON.stringify({ status }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to update RFQ status");
    }

    return data; // or return data if you need the message too
  } catch (error) {
    console.error("adminRespondToRFQ error:", error.message);
    throw error;
  }
}




export async function addQuotation({ rfqId, products, expectedShippingDate, documentFile,quantity }) {
  try {
    const formData = new FormData();

    formData.append("rfqId", rfqId);
    formData.append("products", JSON.stringify(products)); // must be a JSON string
    formData.append("expected_shipping_date", expectedShippingDate);

    if (documentFile) {
      formData.append("document", documentFile); // field name must match `req.file`
    }

  

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/quotation/create`, {
      method: "POST",
      body: formData,
      credentials: "include", // send cookies if using session auth
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to add quotation");
    }

    return data;
  } catch (error) {
    console.error("addQuotation error:", error.message);
    throw error;
  }
}
