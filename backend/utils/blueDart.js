// const dotenv = require("dotenv");
// dotenv.config();
// const soap = require('soap');

// const WSDL_URL = 'https://apigateway-sandbox.bluedart.com/in/transportation/waybill/v1/GenerateWayBill	';
// const TRACK_WSDL_URL = 'https://netconnect.bluedart.com/API-QA/Ver1.10/Demo/ShippingAPI/Tracking/Tracker.svc?wsdl';
// // console.log('process.env.BLUEDART_LICENSE_KEY', process.env.BLUEDART_LICENSE_KEY)
// exports.createBlueDartShipment = async (order) => {
//     // console.log('Creating BlueDart Shipment for Order:', order);
//     const requestArgs = {
//         Request: {
//             Consignee: {
//                 ConsigneeName: order.shippingAddress.name,
//                 Address: order.shippingAddress.addressLine1,
//                 City: order.shippingAddress.city,
//                 Pincode: order.shippingAddress.pincode,
//                 State: order.shippingAddress.state,
//                 TelephoneNumber: order.shippingAddress.phone,
//             },
//             Services: {
//                 ActualWeight: '1',
//                 CollectableAmount: order.payableAmount.toFixed(2),
//                 Commodity: 'Food Items',
//                 CreditReferenceNo: order._id.toString(),
//                 DeclaredValue: order.payableAmount.toFixed(2),
//                 InvoiceNo: order.invoice?.invoiceId || 'NA',
//                 PackType: 'Dox',
//                 PickupDate: new Date().toISOString().slice(0, 10),
//                 PickupTime: '1800',
//                 PieceCount: order.items.length,
//                 ProductCode: 'A',
//                 ProductType: 'Dutiable',
//                 SpecialInstruction: 'Handle with care',
//                 SubProductCode: 'P',
//                 Weight: '1',
//             },
//             Shipper: {
//                 CustomerName: 'Your Company Name',
//                 CustomerAddress1: 'Your Warehouse Address',
//                 OriginArea: 'DEL',
//                 CustomerPincode: '110001',
//                 TelephoneNumber: '0111111111',
//             },
//             Profile: {
//                 Api_type: 'S',
//                 LicenceKey: process.env.BLUEDART_LICENSE_KEY,
//                 LoginID: process.env.BLUEDART_LOGIN_ID,
//                 Version: '1.3',
//                 AreaCode: 'DEL',
//                 CustomerCode: process.env.BLUEDART_CUSTOMER_CODE,
//                 EntityCode: process.env.BLUEDART_ENTITY_CODE,
//                 ParentCode: '',
//             },
//         },
//     };

//     try {
//         const client = await soap.createClientAsync(WSDL_URL);
//         console.log('client', client);
//         const [result] = await client.GenerateWayBillAsync(requestArgs);
//         const response = result?.GenerateWayBillResult;

//         if (response?.WayBillNumber) {
//             console.log('AWB Created:', response.WayBillNumber);
//             return { success: true, awb: response.WayBillNumber, data: response };
//         } else {
//             console.error('AWB Creation Failed:', response);
//             return { success: false, message: response?.Status || 'AWB creation failed.' };
//         }
//     } catch (error) {
//         console.error('SOAP Error:', error);
//         return { success: false, error };
//     }
// };

// exports.cancelBlueDartShipment = async (awbNumber) => {
//     const requestArgs = {
//         Request: {
//             AWBNo: awbNumber,
//             Profile: {
//                 Api_type: 'S',
//                 LicenceKey: process.env.BLUEDART_LICENSE_KEY,
//                 LoginID: process.env.BLUEDART_LOGIN_ID,
//                 CustomerCode: process.env.BLUEDART_CUSTOMER_CODE,
//                 EntityCode: process.env.BLUEDART_ENTITY_CODE,
//                 Version: '1.3',
//                 AreaCode: 'DEL',
//             }
//         }
//     };

//     try {
//         const client = await soap.createClientAsync(WSDL_URL);
//         const [result] = await client.CancelWayBillAsync(requestArgs);
//         const res = result?.CancelWayBillResult;

//         if (res?.Status === "Success") {
//             return { success: true, message: "Shipment cancelled successfully." };
//         } else {
//             return { success: false, message: res?.Status || "Cancellation failed." };
//         }
//     } catch (error) {
//         return { success: false, error };
//     }
// };

// exports.trackBlueDartOrder = async (awbNumber) => {
//     const requestArgs = {
//         awbNo: awbNumber,
//         profile: {
//             Api_type: 'S',
//             LicenceKey: process.env.BLUEDART_LICENSE_KEY,
//             LoginID: process.env.BLUEDART_LOGIN_ID,
//             CustomerCode: process.env.BLUEDART_CUSTOMER_CODE,
//             EntityCode: process.env.BLUEDART_ENTITY_CODE,
//             Version: '1.3',
//             AreaCode: 'DEL',
//         },
//         scan: '1',
//         history: '1',
//         ReturnMode: 0,
//     };

//     try {
//         const client = await soap.createClientAsync(TRACK_WSDL_URL);
//         const [result] = await client.GetAWBTrackAsync(requestArgs);
//         const response = result?.GetAWBTrackResult;

//         if (response?.Status === "Success") {
//             return {
//                 success: true,
//                 data: {
//                     awbNumber,
//                     status: response.StatusInformation,
//                     scanDetails: response.Scans,
//                 },
//             };
//         } else {
//             return { success: false, message: response?.Status || "Tracking failed." };
//         }
//     } catch (error) {
//         return { success: false, error };
//     }
// };

const axios = require("axios");
const dotenv = require("dotenv");

dotenv.config();

const CompanyProfile = require("../models/companyProfile.model");

const getBlueDartToken = async () => {
  const company = await CompanyProfile.findOne();

  const tokenAgeInMs =
    Date.now() - new Date(company?.blueDartTokenCreatedAt || 0).getTime();
  const tokenValid =
    company?.blueDartToken && tokenAgeInMs < 24 * 60 * 60 * 1000; // 24 hours

  if (tokenValid) {
    return company.blueDartToken;
  }

  try {
    const response = await axios.get(
      "https://apigateway-sandbox.bluedart.com/in/transportation/token/v1/login",
      {
        headers: {
          ClientID: process.env.BLUEDART_API_KEY,
          clientSecret: process.env.BLUEDART_CLIENT_SECRET,
        },
      }
    );
    console.log("BlueDart Token", response.data);
    const newToken = response?.data?.JWTToken;
    if (newToken) {
      company.blueDartToken = newToken;
      company.blueDartTokenCreatedAt = new Date();
      await company.save();
      return newToken;
    } else {
      throw new Error("Token not returned from BlueDart");
    }
  } catch (error) {
    console.error(
      "Error generating BlueDart token:",
      error?.response?.data || error.message
    );
    throw new Error("Failed to generate BlueDart token");
  }
};

// Create Waybill (Generate Shipment)
exports.createBlueDartShipment = async (order, options = {}) => {
  // options: { isReturn: boolean, returnPickupFrom: {...}, returnDeliverTo: {...} }
  const jwtToken = await getBlueDartToken();
  const company = await CompanyProfile.findOne();

  const isReturn = !!options.isReturn;

  // Determine shipper and consignee based on direction
  let shipperInfo;
  let consigneeInfo;

  if (!isReturn) {
    // Forward shipment: shipper is company/vendor, consignee is customer (shippingAddress)
    shipperInfo = {
      CustomerAddress1: company?.address.street,
      CustomerAddress2: company?.address.city,
      CustomerAddress3: company?.address.state,
      CustomerAddressinfo: "",
      CustomerCode: process.env.BLUEDART_CUSTOMER_CODE,
      CustomerEmailID: company?.email,
      CustomerGSTNumber: "",
      CustomerLatitude: "",
      CustomerLongitude: "",
      CustomerMaskedContactNumber: "",
      CustomerMobile: company?.phoneNo,
      CustomerName: company?.companyName,
      CustomerPincode: process.env.BLUEDART_ENTITY_CODE,
      CustomerTelephone: "9999999999",
      IsToPayCustomer: false,
      OriginArea: process.env.BLUEDART_ORIGIN_AREA,
      Sender: company?.companyName,
      VendorCode: process.env.BLUEDART_CUSTOMER_CODE,
    };
    consigneeInfo = {
      ConsigneeAddress1: order.shippingAddress.addressLine1,
      ConsigneeAddress2: order.shippingAddress.city,
      ConsigneeAddress3: order.shippingAddress.state,
      ConsigneeEmailID: order.shippingAddress.email,
      ConsigneeFullAddress: `${order.shippingAddress.addressLine1}, ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}`,
      ConsigneeMobile: order.shippingAddress.phone,
      ConsigneeName: order.shippingAddress.name,
      ConsigneePincode: order.shippingAddress.pincode,
    };
  } else {
    // Reverse shipment: pickup from customer, deliver to vendor/company
    // Shipper = customer (original buyer), Consignee = company/vendor
    const pickupFrom = options.returnPickupFrom || {
      name: order.shippingAddress?.name || "",
      addressLine1: order.shippingAddress?.addressLine1 || "",
      city: order.shippingAddress?.city || "",
      state: order.shippingAddress?.state || "",
      pincode: order.shippingAddress?.pincode || "",
      phone: order.shippingAddress?.phone || "",
      email: order.shippingAddress?.email || "",
    };
    const deliverTo = options.returnDeliverTo || {
      name: company?.companyName || "",
      addressLine1: company?.address.street || "",
      city: company?.address.city || "",
      state: company?.address.state || "",
      pincode: company?.address.pincode || "",
      phone: company?.phoneNo || "",
      email: company?.email || "",
    };

    shipperInfo = {
      CustomerAddress1: pickupFrom.addressLine1,
      CustomerAddress2: pickupFrom.city,
      CustomerAddress3: pickupFrom.state,
      CustomerAddressinfo: "",
      CustomerCode: process.env.BLUEDART_CUSTOMER_CODE, // keeping same vendor code if required
      CustomerEmailID: pickupFrom.email,
      CustomerGSTNumber: "",
      CustomerLatitude: "",
      CustomerLongitude: "",
      CustomerMaskedContactNumber: "",
      CustomerMobile: pickupFrom.phone,
      CustomerName: pickupFrom.name,
      CustomerPincode: pickupFrom.pincode,
      CustomerTelephone: "9999999999",
      IsToPayCustomer: true, // as required for return
      OriginArea: process.env.BLUEDART_ORIGIN_AREA,
      Sender: pickupFrom.name,
      VendorCode: process.env.BLUEDART_CUSTOMER_CODE,
    };
    consigneeInfo = {
      ConsigneeAddress1: deliverTo.addressLine1,
      ConsigneeAddress2: deliverTo.city,
      ConsigneeAddress3: deliverTo.state,
      ConsigneeEmailID: deliverTo.email,
      ConsigneeFullAddress: `${deliverTo.addressLine1}, ${deliverTo.city}, ${deliverTo.state} - ${deliverTo.pincode}`,
      ConsigneeMobile: deliverTo.phone,
      ConsigneeName: deliverTo.name,
      ConsigneePincode: deliverTo.pincode,
    };
  }

  const requestBody = {
    Request: {
      Consignee: consigneeInfo,
      Returnadds: {
        ManifestNumber: "",
        ReturnAddress1: company?.address.street,
        ReturnAddress2: company?.address.city,
        ReturnAddress3: company?.address.state,
        ReturnContact: company?.companyName,
        ReturnEmailID: company?.email,
        ReturnMobile: company?.phoneNo,
        ReturnPincode: company?.address.pincode,
      },
      Services: {
        AWBNo: "",
        ActualWeight: order.dimensions?.actualWeight?.toString() || "0",
        CollectableAmount:
          isReturn ? 0 : (order.paymentInfo?.method === "COD" ? order.payableAmount : 0),
        CreditReferenceNo: `${order._id?.toString().slice(-10) || ""}_${Date.now()
          .toString()
          .slice(-4)}`,
        CreditReferenceNo2: "",
        CreditReferenceNo3: "",
        CurrencyCode: "INR",
        DeclaredValue: order.payableAmount || 0,
        DeliveryTimeSlot: "",
        Dimensions: [
          {
            Breadth: order.dimensions?.breadth?.toString() || "0",
            Count: 1,
            Height: order.dimensions?.height?.toString() || "0",
            Length: order.dimensions?.length?.toString() || "0",
          },
        ],
        FavouringName: "",
        ForwardAWBNo: "",
        ForwardLogisticCompName: "",
        InsurancePaidBy: "",
        InvoiceNo: "",
        IsChequeDD: "",
        IsDedicatedDeliveryNetwork: false,
        IsForcePickup: false,
        IsPartialPickup: false,
        IsReversePickup: isReturn, // true for return
        ItemCount: order.items?.length || 1,
        OTPBasedDelivery: "0",
        OTPCode: "",
        Officecutofftime: "",
        PDFOutputNotRequired: true,
        PackType: "",
        ParcelShopCode: "",
        PayableAt: "",
        PickupDate: `/Date(${Date.now()})/`,
        PickupMode: "",
        PickupTime: "0800",
        PickupType: "",
        PieceCount: 1,
        PreferredPickupTimeSlot: "",
        ProductCode: "A",
        ProductFeature: "",
        ProductType: 1,
        RegisterPickup: true,
        SpecialInstruction: "",
        SubProductCode:
          isReturn ? "P" : (order.paymentInfo?.method === "COD" ? "C" : "P"),
        TotalCashPaytoCustomer: 0,
        itemdtl: (order.items || []).map((item) => ({
          ItemID: item._id?.toString().slice(-15) || "",
          ItemName: item.productId?.toString() || "",
          ItemValue: item.pricePerUnit || 0,
          Itemquantity: item.quantity || 1,
          TotalValue: item.totalPrice || 0,
          InvoiceDate: `/Date(${new Date(order.createdAt || Date.now()).getTime()})/`,
          InvoiceNumber: order.paymentInfo?.paymentId || "",
          docType: "INV",
          subSupplyType: 1,
          supplyType: "0",
          SGSTAmount: 0,
          CGSTAmount: 0,
          IGSTAmount: 0,
          IGSTRate: 0,
          TaxableAmount: 0,
          cessAmount: "0.0",
          SellerName: "Your Store Name",
          SellerGSTNNumber: "",
          PlaceofSupply: order.shippingAddress?.city || "",
          ProductDesc1: "Order Items",
          ProductDesc2: "Order Items",
          ReturnReason: "",
          SKUNumber: "",
          countryOfOrigin: "IN",
        })),
        noOfDCGiven: 0,
      },
      Shipper: shipperInfo,
    },
    Profile: {
      LoginID: process.env.BLUEDART_LOGIN_ID,
      LicenceKey: process.env.BLUEDART_LICENSE_KEY,
      Api_type: "S",
    },
  };

  try {
    console.log("requestBody", requestBody);
    const response = await axios.post(
      `https://apigateway-sandbox.bluedart.com/in/transportation/waybill/v1/GenerateWayBill`,
      requestBody,
      {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          JWTToken: jwtToken,
        },
      }
    );

    if (response.data?.GenerateWayBillResult?.AWBNo) {
      return {
        success: true,
        awb: response.data.GenerateWayBillResult.AWBNo,
        data: response.data,
      };
    } else {
      return {
        success: false,
        message: response.data?.Status || "AWB creation failed.",
      };
    }
  } catch (error) {
    const data = error.response?.data || {};
    const statusInfo =
      data?.["error-response"]?.[0]?.Status?.[0]?.StatusInformation ||
      "Unknown BlueDart error";
    console.error("BlueDart REST Error:", JSON.stringify(data, null, 2));

    return {
      success: false,
      error: {
        status: data.status || 500,
        message: statusInfo,
      },
    };
  }
};


// Cancel Shipment API
exports.cancelBlueDartShipment = async (awbNumber) => {
  const jwtToken = process.env.BLUEDART_TOKEN;

  const requestBody = {
    Request: {
      AWBNo: awbNumber,
      Profile: {
        Api_type: "S",
        LicenceKey: process.env.BLUEDART_LICENSE_KEY,
        LoginID: process.env.BLUEDART_LOGIN_ID,
        CustomerCode: process.env.BLUEDART_CUSTOMER_CODE,
        EntityCode: process.env.BLUEDART_ENTITY_CODE,
        Version: "1.3",
        AreaCode: "DEL",
      },
    },
  };

  try {
    const response = await axios.post(
      `https://apigateway-sandbox.bluedart.com/in/transportation/waybill/v1/CancelWayBill`,
      requestBody,
      {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          JWTToken: jwtToken,
        },
      }
    );

    if (response.data?.Status === "Success") {
      return { success: true, message: "Shipment cancelled successfully." };
    } else {
      return {
        success: false,
        message: response.data?.Status || "Cancellation failed.",
      };
    }
  } catch (error) {
    const data = error.response?.data || {};
    console.error("Cancel API Error:", JSON.stringify(data, null, 2));
    return { success: false, error: data };
  }
};


exports.trackBlueDartOrder = async (awbNumber) => {
  const baseUrl = "https://apigateway.bluedart.com/in/transportation/tracking/v1/shipment";

  try {
    // const token = await getBlueDartToken();
    const token = process.env.BLUEDART_TOKEN;

    const params = {
      handler: "tnt",
      loginid: process.env.BLUEDART_LIVE_LOGIN_ID,
      numbers: awbNumber,
      format: "json",
      lickey: process.env.BLUEDART_TRACKING_LICENSE_KEY,
      scan: "1",
      action: "custawbquery",
      verno: "1",
      awb: "awb",
    };

    const headers = {
      'JWTToken': `${token}`,
    };
    console.log('headers', headers)
    const response = await axios.get(baseUrl, { params, headers });

    return {
      success: true,
      data: response.data, // return full response
    };

  } catch (error) {
    console.error("BlueDart Tracking Error:", error.message);
    return { success: false, error: error.message };
  }
};


