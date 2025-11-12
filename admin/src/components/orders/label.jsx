'use client'

import React from "react";
import JsBarcode from "jsbarcode";

const Label = ({
  data,
  // Default values for fields not in data
  companyName = "BLUEDART",
  
 
  
  
  
}) => {
  
  // Extract data from the data prop

  const serviceType = `Dart Apex ${data?.paymentMethod === "COD" ? "COD" : "Prepaid"}`
  const originCode = data?.companyProfile?.bluedartOriginArea || ""
  const destinationCode = `${data?.blueDart?.DestinationArea}/${data?.blueDart?.DestinationLocation}/${data?.blueDart?.ClusterCode}` || ""
  
  const bookingDate = data?.bookingDate ? new Date(data.bookingDate).toLocaleDateString('en-GB') : "";
  
  const shipToName = data?.shippingAddress?.name?.toUpperCase() || "";
  const shipToAddress1 = data?.shippingAddress?.addressLine1 || "";
  const shipToCity = data?.shippingAddress?.city?.toUpperCase() || "";
  const shipToState = data?.shippingAddress?.state?.toUpperCase() || "";
  const shipToCountry = data?.shippingAddress?.country?.toUpperCase() || "INDIA";
  const shipToPin = data?.shippingAddress?.pincode || "";
  const shipTofullPhone = data?.shippingAddress?.phone || "";
  const shipToPhone = shipTofullPhone ? `xxxxx${shipTofullPhone.slice(-4)}` : "";
  
  const codAmount = data?.paymentMethod === "COD" ? data?.payableAmount?.toString() : "0";
  const currency = "INR";
  const orderValue = data?.payableAmount?.toFixed(2) || "0.00";
  const dimensions = data?.dimensions && `${data.dimensions.length}.0 x ${data.dimensions.breadth}.0 x ${data.dimensions.height}.0`
  const weight = data?.dimensions?.actualWeight?.toString() || "0.00";
  
  const items = data?.items?.map((item, index) => ({
    srNo: index + 1,
    sku: item.sku || "",
    description: item.title || "",
    quantity: item.quantity || 1
  })) || [{ srNo: 1, sku: "", description: "", quantity: 1 }];

  const trackingNumber = data?.awbNumber || "";
  const packageBarcode = data?.blueDart?.ReferenceNo || ""
  const shipFromCode = data?.companyProfile?.bluedartCustomerCode ||""
  const shipFromName = data?.companyProfile?.companyName||""
  const shipFromAddress1 = data?.companyProfile?.address?.street||""
  const shipFromAddress2 = ""
  const shipFromCity = data?.companyProfile?.address?.city||""
  const shipFromState = data?.companyProfile?.address?.state||""
  const shipFromCountry = data?.companyProfile?.address?.country||""
  const shipFromPin = data?.companyProfile?.address?.pincode||""
  const shipFromfullPhone = data?.companyProfile?.phoneNo || "";
  const shipFromPhone = shipFromfullPhone ? `xxxxx${shipTofullPhone.slice(-4)}` : "";
  
  // Return address
  const returnAddress = `${shipFromName} ${shipFromName} ${shipFromAddress1} ${shipFromAddress2} ${shipFromCity} ${shipFromCity} ${shipFromPin} ${shipFromState}`;
  
  
  const generateBarcode = (text, elementId) => {
    React.useEffect(() => {
      const canvas = document.getElementById(elementId);
      if (canvas && text) {
        try {
          JsBarcode(canvas, text, {
            format: "CODE128",
            width: 1,
            height: 40,
            displayValue: false,
            margin: 0,
            background: "#ffffff",
            lineColor: "#000000"
          });
        } catch (error) {
          console.error("Barcode generation error:", error);
        }
      }
    }, [text, elementId]);

    return <canvas id={elementId} />;
  };

  return (
    <div className="max-w-xl mx-auto p-2" style={{ backgroundColor: "#ffffff" }}>
      <div className="border-2" style={{ borderColor: "#000000", backgroundColor: "#ffffff" }}>
        {/* Header */}
        <div className="px-3 py-1 border-b" style={{ backgroundColor: "#ffffff", borderColor: "#000000" }}>
          <div className="text-right">
            <h1 className="text-xl font-bold tracking-wider" style={{ color: "#000000" }}>
              {companyName}
            </h1>
            <div className="text-xs">
              <div className="font-bold">{serviceType}</div>
              <div>BKG. Date - {bookingDate}</div>
            </div>
          </div>
        </div>

        {/* Main barcode */}
        <div className="px-3 py-2 text-center border-b" style={{ borderColor: "#9ca3af" }}>
          <div className="flex justify-center mb-1">
            {generateBarcode(trackingNumber, "main-barcode")}
          </div>
          <div className="text-base tracking-widest">
            {trackingNumber.split("").join(" ")}
          </div>
        </div>

        {/* Origin and Destination */}
        <div className="px-3 py-1 border-b" style={{ borderColor: "#9ca3af" }}>
          <div className="flex justify-between text-[10px] font-semibold">
            <span>ORG: {originCode}</span>
            <span className="font-bold">
              DST: <span className="text-[11px]">{destinationCode}</span>
            </span>
          </div>
        </div>

        {/* Shipping Details */}
        <div className="px-3 py-1 border-b" style={{ borderColor: "#000000" }}>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="font-bold text-sm mb-0.5">SHIP TO:</div>
              <div className="text-[10px] leading-tight">
                <div className="font-bold">{shipToName}</div>
                <div className="font-bold">{shipToName}</div>
                <div className="font-bold">{shipToAddress1}</div>
                <div className="font-bold">{shipToCity} {shipToState} {shipToCountry} - {shipToPin}</div>
                <div className="font-bold mt-0.5">📞 {shipToPhone}</div>
              </div>
            </div>
            <div>
              <div className="font-bold text-sm mb-0.5">SHIP FROM:</div>
              <div className="text-[10px] leading-tight">
                <div className="font-bold">CODE: {shipFromCode}</div>
                <div>{shipFromName}</div>
                <div>{shipFromName}</div>
                <div>{shipFromAddress1}</div>
                <div>{shipFromAddress2}</div>
                <div>{shipFromCity} - {shipFromPin}</div>
                <div>{shipFromState} {shipFromCountry}</div>
                <div className="font-semibold mt-0.5">📞 {shipFromPhone}</div>
              </div>
            </div>
          </div>
        </div>

        {/* COD Amount */}
        <div className="px-3 py-1 text-center">
          <div className="font-bold text-base">COLLECT CASH OF {codAmount} {currency}</div>
        </div>

        {/* Package Details Table */}
        <div className="px-3 py-0.5">
          <table className="w-full text-[10px] border" style={{ borderColor: "#374151" }}>
            <thead>
              <tr>
                <th className="border-r p-0.5 font-normal text-center" style={{ borderColor: "#9ca3af", color: "#374151" }}>
                  Order Value ({currency})
                </th>
                <th className="border-r p-0.5 font-normal text-center" style={{ borderColor: "#9ca3af", color: "#374151" }}>
                  Dimensions(cms)
                </th>
                <th className="p-0.5 font-normal text-center" style={{ color: "#374151" }}>
                  Weight(KGs)
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border-r p-0.5 text-center font-bold" style={{ borderColor: "#9ca3af" }}>
                  {orderValue}
                </td>
                <td className="border-r p-0.5 text-center font-bold" style={{ borderColor: "#9ca3af" }}>
                  {dimensions}
                </td>
                <td className="p-0.5 text-center font-bold">{weight}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Package Barcode */}
        <div className="px-3 py-2 text-center">
          <div className="flex justify-center mb-1">
            {generateBarcode(packageBarcode, "package-barcode")}
          </div>
          <div className="font-bold text-sm">{packageBarcode}</div>
        </div>

        {/* Item Details Table */}
        <div className="px-3 py-2 border-b" style={{ borderColor: "#9ca3af" }}>
          <table className="w-full text-[10px] border" style={{ borderColor: "#374151" }}>
            <thead>
              <tr className="border-b" style={{ borderColor: "#374151" }}>
                <th className="text-left p-0.5 font-semibold border-r" style={{ borderColor: "#374151" }}>
                  S. No.
                </th>
                <th className="text-left p-0.5 font-semibold border-r" style={{ borderColor: "#374151" }}>
                  Item SKU
                </th>
                <th className="text-left p-0.5 font-semibold border-r" style={{ borderColor: "#374151" }}>
                  Item Description
                </th>
                <th className="text-left p-0.5 font-semibold" style={{ borderColor: "#374151" }}>
                  Quantity
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={index} className="border-b" style={{ borderColor: "#374151" }}>
                  <td className="p-0.5 font-bold border-r" style={{ borderColor: "#374151" }}>
                    {item.srNo}
                  </td>
                  <td className="p-0.5 font-bold border-r" style={{ borderColor: "#374151" }}>
                    {item.sku}
                  </td>
                  <td className="p-0.5 font-bold border-r" style={{ borderColor: "#374151" }}>
                    {item.description}
                  </td>
                  <td className="p-0.5 font-bold">{item.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Return Address */}
        <div className="px-3 py-2 text-[10px]">
          <div className="font-semibold">If Undelivered, Return To :</div>
          <div className="font-bold">
            {returnAddress}
          </div>
          <div className="font-bold border-b mb-2" style={{ borderColor: "#374151" }}></div>
          <div className="text-[9px] text-center" style={{ color: "#4b5563" }}>
            "Subject to the 'Conditions of Carriage', which limits the liability
            of {companyName} for loss, delay or damage to the consignment. {companyName}
            is not responsible for the quality of the product or any deficiency
            in product price. Visit http://www.{companyName.toLowerCase()}.com/conditions.html to
            view the Conditions of Carriage."
          </div>
        </div>
      </div>
    </div>
  );
};

export default Label;