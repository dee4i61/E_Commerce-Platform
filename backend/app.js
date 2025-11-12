const dotenv = require("dotenv");
dotenv.config();
const morgan = require("morgan");
const cors = require("cors");
const express = require("express");
const cookieParser = require("cookie-parser");
const app = express();

// app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());
// app.use(
//   cors({
//     origin: ["https://dilbahars.vercel.app","https://dilbahars-admin.vercel.app","http://localhost:5173", "http://localhost:5174" , "http://localhost:3001","http://localhost:3002","http://localhost:3000"],
//     credentials: true,
//   })
// );


app.use(
  cors({
    origin: function (origin, callback) {
      const allowedOrigins = [
        "https://dilbahars.vercel.app",
        "https://dilbahars-admin.vercel.app",
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:3001",
        "http://localhost:3002",
        "http://localhost:3000",
        "http://localhost:5000",
        "https://www.rrmca.in",
        "https://admin.rrmca.in"
      ];
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("CORS not allowed for this origin: " + origin));
      }
    },  
    credentials: true,
  })
);



app.get("/", (req, res) => {
  res.status(200).send("Setup backend");
});

 const categoryRoute = require("./routes/category.router");
 const productRoute = require("./routes/product.router");
 const couponRoute = require("./routes/coupon.router");
 const B2CRoute = require("./routes/b2c.router");
 const cartRoute = require("./routes/cart.router");
 const b2bRoute = require("./routes/b2b.router");
 const reviewRoute = require("./routes/review.router")
 const rfqRoute = require('./routes/rfq.router')
 const staffRoute = require('./routes/staff.router')
 const invoiceRoute = require('./routes/invoice.router')
 const quotationRoute = require('./routes/quotation.router')
 const orderRoute = require('./routes/order.router')
 const queryRoute = require('./routes/query.router')
 const notificationRoute = require('./routes/notification.router')
 const contactRoute = require('./routes/contact.router')
 const BlogRoute = require('./routes/blog.router')
 const Wishlist = require('./routes/wishList.router')
 const testimonial = require('./routes/testimonials.router')
 const dashboardRoute = require('./routes/dashboard.router')
 const companyProfileRoute = require('./routes/comapanyProfile.router')
 const b2cauthRoute = require('./routes/b2cAuth.routes')
 const b2bauthRoute = require('./routes/b2bAuth.router')

app.use("/api/v1/b2b-auth", b2bauthRoute)
app.use("/api/v1/b2c-auth", b2cauthRoute)
app.use("/api/v1/category", categoryRoute)
app.use("/api/v1/product", productRoute)
app.use("/api/v1/coupon", couponRoute)
app.use("/api/v1/b2c", B2CRoute)
app.use("/api/v1/cart", cartRoute)
app.use("/api/v1/b2b", b2bRoute)
app.use('/api/v1/review', reviewRoute)
app.use('/api/v1/rfq', rfqRoute)
app.use('/api/v1/staff', staffRoute)
app.use('/api/v1/invoice', invoiceRoute)
app.use('/api/v1/quotation', quotationRoute)
app.use('/api/v1/order', orderRoute)
app.use('/api/v1/query', queryRoute)
app.use('/api/v1/notification', notificationRoute)
app.use('/api/v1/contact', contactRoute)
app.use('/api/v1/blog', BlogRoute)
app.use('/api/v1/wishlist', Wishlist)
app.use('/api/v1/testimonials',testimonial)
app.use('/api/v1/admin-dashboard', dashboardRoute)
app.use('/api/v1/company', companyProfileRoute)

module.exports = app;
  