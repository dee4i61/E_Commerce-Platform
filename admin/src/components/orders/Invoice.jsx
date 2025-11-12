import React from 'react';

const Invoice = ({ data }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatCurrency = (amount) => {
    return `₹${amount.toFixed(2)}`;
  };

  const calculateTaxAmount = (totalPrice, taxPercentage) => {
    return (totalPrice * (taxPercentage || 0)) / 100;
  };

  const calculateTotalTax = () => {
    return data.items?.reduce((total, item) => {
      const taxAmount = calculateTaxAmount(item.totalPrice, item.productId?.tax);
      return total + taxAmount;
    }, 0) || 0;
  };

  if (!data || Object.keys(data).length === 0) {
    return <div>No invoice data available</div>;
  }

  const totalTaxAmount = calculateTotalTax();

  return (
    <div style={{ 
      width: '210mm', 
      minHeight: '297mm', 
      padding: '20mm', 
      margin: '0 auto', 
      backgroundColor: 'white',
      fontFamily: 'Arial, sans-serif',
      fontSize: '12px',
      lineHeight: '1.4',
      color: '#333'
    }}>
      {/* Header */}
      <div style={{ borderBottom: '3px solid #4F46E5', paddingBottom: '20px', marginBottom: '30px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ 
              fontSize: '28px', 
              fontWeight: 'bold', 
              color: '#4F46E5', 
              margin: '0 0 10px 0' 
            }}>
                Dilbahars
            </h1>
            <div style={{ color: '#666', fontSize: '11px' }}>
              <div>Your Business Address</div>
              <div>City, State - Pincode</div>
              <div>Phone: +91 XXXXXXXXXX</div>
              <div>Email: info@yourcompany.com</div>
              <div>GSTIN: XXXXXXXXXXXX</div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <h2 style={{ 
              fontSize: '24px', 
              fontWeight: 'bold', 
              color: '#4F46E5', 
              margin: '0 0 10px 0' 
            }}>
              INVOICE
            </h2>
            <div style={{ fontSize: '11px', color: '#666' }}>
              <div><strong>Date:</strong> {formatDate(data.createdAt)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Information */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
        <div style={{ width: '48%' }}>
          <h3 style={{ 
            fontSize: '14px', 
            fontWeight: 'bold', 
            color: '#4F46E5', 
            marginBottom: '10px',
            borderBottom: '1px solid #E5E7EB',
            paddingBottom: '5px'
          }}>
            BILL TO:
          </h3>
          <div style={{ fontSize: '11px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
              {data.billingAddress?.name}
            </div>
            <div>{data.billingAddress?.addressLine1}</div>
            <div>{data.billingAddress?.city}, {data.billingAddress?.state}</div>
            <div>{data.billingAddress?.pincode}</div>
            <div>{data.billingAddress?.country}</div>
            <div style={{ marginTop: '5px' }}>
              <strong>Phone:</strong> {data.billingAddress?.phone}
            </div>
            <div><strong>Email:</strong> {data.billingAddress?.email}</div>
          </div>
        </div>

        <div style={{ width: '48%' }}>
          <h3 style={{ 
            fontSize: '14px', 
            fontWeight: 'bold', 
            color: '#4F46E5', 
            marginBottom: '10px',
            borderBottom: '1px solid #E5E7EB',
            paddingBottom: '5px'
          }}>
            SHIP TO:
          </h3>
          <div style={{ fontSize: '11px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
              {data.shippingAddress?.name}
            </div>
            <div>{data.shippingAddress?.addressLine1}</div>
            <div>{data.shippingAddress?.city}, {data.shippingAddress?.state}</div>
            <div>{data.shippingAddress?.pincode}</div>
            <div>{data.shippingAddress?.country}</div>
            <div style={{ marginTop: '5px' }}>
              <strong>Phone:</strong> {data.shippingAddress?.phone}
            </div>
            <div><strong>Email:</strong> {data.shippingAddress?.email}</div>
          </div>
        </div>
      </div>

      {/* Order Details Table */}
      <div style={{ marginBottom: '30px' }}>
        <table style={{ 
          width: '100%', 
          borderCollapse: 'collapse',
          border: '1px solid #E5E7EB'
        }}>
          <thead>
            <tr style={{ backgroundColor: '#F3F4F6' }}>
              <th style={{ 
                padding: '12px 8px', 
                textAlign: 'left', 
                fontSize: '11px', 
                fontWeight: 'bold',
                border: '1px solid #E5E7EB'
              }}>
                ITEM DESCRIPTION
              </th>
              <th style={{ 
                padding: '12px 8px', 
                textAlign: 'right', 
                fontSize: '11px', 
                fontWeight: 'bold',
                border: '1px solid #E5E7EB',
                width: '60px'
              }}>
                QTY
              </th>
              <th style={{ 
                padding: '12px 8px', 
                textAlign: 'right', 
                fontSize: '11px', 
                fontWeight: 'bold',
                border: '1px solid #E5E7EB',
                width: '80px'
              }}>
                UNIT PRICE
              </th>
              <th style={{ 
                padding: '12px 8px', 
                textAlign: 'right', 
                fontSize: '11px', 
                fontWeight: 'bold',
                border: '1px solid #E5E7EB',
                width: '60px'
              }}>
                TAX %
              </th>
              <th style={{ 
                padding: '12px 8px', 
                textAlign: 'right', 
                fontSize: '11px', 
                fontWeight: 'bold',
                border: '1px solid #E5E7EB',
                width: '80px'
              }}>
                TAX AMT
              </th>
              <th style={{ 
                padding: '12px 8px', 
                textAlign: 'right', 
                fontSize: '11px', 
                fontWeight: 'bold',
                border: '1px solid #E5E7EB',
                width: '100px'
              }}>
                TOTAL
              </th>
            </tr>
          </thead>
          <tbody>
            {data.items?.map((item, index) => {
              const taxPercentage = item.productId?.tax || 0;
              const taxAmount = calculateTaxAmount(item.totalPrice, taxPercentage);
              
              return (
                <tr key={index}>
                  <td style={{ 
                    padding: '12px 8px', 
                    fontSize: '11px',
                    border: '1px solid #E5E7EB',
                    verticalAlign: 'top'
                  }}>
                    <div style={{ fontWeight: 'bold', marginBottom: '2px' }}>
                      {item.productId?.sku || 'Product'}
                    </div>
                    <div style={{ color: '#666', fontSize: '10px' }}>
                      {item.productId?.subtitle}
                    </div>
                  </td>
                  <td style={{ 
                    padding: '12px 8px', 
                    textAlign: 'right', 
                    fontSize: '11px',
                    border: '1px solid #E5E7EB'
                  }}>
                    {item.quantity}
                  </td>
                  <td style={{ 
                    padding: '12px 8px', 
                    textAlign: 'right', 
                    fontSize: '11px',
                    border: '1px solid #E5E7EB'
                  }}>
                    {formatCurrency(item.pricePerUnit)}
                  </td>
                  <td style={{ 
                    padding: '12px 8px', 
                    textAlign: 'right', 
                    fontSize: '11px',
                    border: '1px solid #E5E7EB'
                  }}>
                    {taxPercentage}%
                  </td>
                  <td style={{ 
                    padding: '12px 8px', 
                    textAlign: 'right', 
                    fontSize: '11px',
                    border: '1px solid #E5E7EB'
                  }}>
                    {formatCurrency(taxAmount)}
                  </td>
                  <td style={{ 
                    padding: '12px 8px', 
                    textAlign: 'right', 
                    fontSize: '11px',
                    border: '1px solid #E5E7EB',
                    fontWeight: 'bold'
                  }}>
                    {formatCurrency(item.totalPrice + taxAmount)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Totals Section */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '30px' }}>
        <div style={{ width: '300px' }}>
          <div style={{ 
            border: '1px solid #E5E7EB',
            backgroundColor: '#F9FAFB'
          }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              padding: '8px 12px',
              fontSize: '11px',
              borderBottom: '1px solid #E5E7EB'
            }}>
              <span>Subtotal (excl. tax):</span>
              <span>{formatCurrency(data.totalAmount)}</span>
            </div>
            
            {totalTaxAmount > 0 && (
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                padding: '8px 12px',
                fontSize: '11px',
                borderBottom: '1px solid #E5E7EB'
              }}>
                <span>Total Tax:</span>
                <span>{formatCurrency(totalTaxAmount)}</span>
              </div>
            )}

            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              padding: '8px 12px',
              fontSize: '11px',
              borderBottom: '1px solid #E5E7EB'
            }}>
              <span>Subtotal (incl. tax):</span>
              <span>{formatCurrency(data.totalAmount + totalTaxAmount)}</span>
            </div>
            
            {data.shippingCharge > 0 && (
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                padding: '8px 12px',
                fontSize: '11px',
                borderBottom: '1px solid #E5E7EB'
              }}>
                <span>Shipping:</span>
                <span>{formatCurrency(data.shippingCharge)}</span>
              </div>
            )}

            {data.discountAmount > 0 && (
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                padding: '8px 12px',
                fontSize: '11px',
                borderBottom: '1px solid #E5E7EB',
                color: '#059669'
              }}>
                <span>
                  Discount {data.coupons?.code ? `(${data.coupons.code})` : ''}:
                </span>
                <span>-{formatCurrency(data.discountAmount)}</span>
              </div>
            )}

            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              padding: '12px',
              fontSize: '14px',
              fontWeight: 'bold',
              backgroundColor: '#4F46E5',
              color: 'white'
            }}>
              <span>Total Amount:</span>
              <span>{formatCurrency(data.payableAmount)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tax Breakdown */}
      {totalTaxAmount > 0 && (
        <div style={{ marginBottom: '30px' }}>
          <h3 style={{ 
            fontSize: '14px', 
            fontWeight: 'bold', 
            color: '#4F46E5', 
            marginBottom: '10px',
            borderBottom: '1px solid #E5E7EB',
            paddingBottom: '5px'
          }}>
            TAX BREAKDOWN:
          </h3>
          <table style={{ 
            width: '100%', 
            borderCollapse: 'collapse',
            border: '1px solid #E5E7EB',
            fontSize: '11px'
          }}>
            <thead>
              <tr style={{ backgroundColor: '#F3F4F6' }}>
                <th style={{ 
                  padding: '8px', 
                  textAlign: 'left', 
                  border: '1px solid #E5E7EB'
                }}>
                  Tax Rate
                </th>
                <th style={{ 
                  padding: '8px', 
                  textAlign: 'right', 
                  border: '1px solid #E5E7EB'
                }}>
                  Taxable Amount
                </th>
                <th style={{ 
                  padding: '8px', 
                  textAlign: 'right', 
                  border: '1px solid #E5E7EB'
                }}>
                  Tax Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {/* Group items by tax rate */}
              {Object.entries(
                data.items?.reduce((acc, item) => {
                  const taxRate = item.productId?.tax || 0;
                  if (!acc[taxRate]) {
                    acc[taxRate] = { taxableAmount: 0, taxAmount: 0 };
                  }
                  acc[taxRate].taxableAmount += item.totalPrice;
                  acc[taxRate].taxAmount += calculateTaxAmount(item.totalPrice, taxRate);
                  return acc;
                }, {}) || {}
              ).map(([taxRate, amounts]) => (
                <tr key={taxRate}>
                  <td style={{ 
                    padding: '8px', 
                    border: '1px solid #E5E7EB'
                  }}>
                    {taxRate}%
                  </td>
                  <td style={{ 
                    padding: '8px', 
                    textAlign: 'right', 
                    border: '1px solid #E5E7EB'
                  }}>
                    {formatCurrency(amounts.taxableAmount)}
                  </td>
                  <td style={{ 
                    padding: '8px', 
                    textAlign: 'right', 
                    border: '1px solid #E5E7EB'
                  }}>
                    {formatCurrency(amounts.taxAmount)}
                  </td>
                </tr>
              ))}
              <tr style={{ fontWeight: 'bold', backgroundColor: '#F3F4F6' }}>
                <td style={{ 
                  padding: '8px', 
                  border: '1px solid #E5E7EB'
                }}>
                  Total
                </td>
                <td style={{ 
                  padding: '8px', 
                  textAlign: 'right', 
                  border: '1px solid #E5E7EB'
                }}>
                  {formatCurrency(data.totalAmount)}
                </td>
                <td style={{ 
                  padding: '8px', 
                  textAlign: 'right', 
                  border: '1px solid #E5E7EB'
                }}>
                  {formatCurrency(totalTaxAmount)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* Payment Information */}
      <div style={{ marginBottom: '30px' }}>
        <h3 style={{ 
          fontSize: '14px', 
          fontWeight: 'bold', 
          color: '#4F46E5', 
          marginBottom: '10px',
          borderBottom: '1px solid #E5E7EB',
          paddingBottom: '5px'
        }}>
          PAYMENT INFORMATION:
        </h3>
        <div style={{ fontSize: '11px' }}>
          <div><strong>Payment Method:</strong> {data.paymentInfo?.method}</div>
          {data.paymentInfo?.paymentId && (
            <div><strong>Transaction ID:</strong> {data.paymentInfo.paymentId}</div>
          )}
          <div><strong>Payment Status:</strong> {data.paymentInfo?.status}</div>
          {data.paymentInfo?.paidAt && (
            <div><strong>Payment Date:</strong> {formatDate(data.paymentInfo.paidAt)}</div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div style={{ 
        borderTop: '1px solid #E5E7EB', 
        paddingTop: '20px',
        textAlign: 'center',
        fontSize: '10px',
        color: '#666'
      }}>
        <p style={{ marginTop: '10px' }}>
          For any queries regarding this invoice, please contact us at support@dilbahars.com
        </p>
        <p style={{ marginTop: '5px' }}>
          This is a computer-generated invoice and does not require a signature.
        </p>
      </div>
    </div>
  );
};

export default Invoice;
