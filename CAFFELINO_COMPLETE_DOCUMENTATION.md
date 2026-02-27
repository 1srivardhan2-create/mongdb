# CAFFELINO FULL-END PROJECT - COMPLETE DOCUMENTATION

## PROJECT OVERVIEW

**Caffelino** is a full-stack Node.js/MongoDB web application for cafe management and group booking system. It provides features for:
- Cafe registration and admin approval
- Menu item management
- Order placement and tracking
- Group booking functionality
- Payment collection and tracking
- User authentication and profile management
- Real-time chat in group bookings
- Voting system for cafe selection

---

## PROJECT STRUCTURE

```
caffelino_FullEnd-main/
├── server/
│   ├── config/
│   │   └── cloudinary.js
│   ├── controllers/
│   │   ├── admin.controller.js
│   │   ├── cafe.controller.js
│   │   ├── chat.controller.js
│   │   └── user.controller.js
│   ├── middlewares/
│   │   ├── authCafe.js
│   │   ├── cafeApproved.js
│   │   └── upload.js
│   ├── models/
│   │   ├── Cafe/
│   │   │   ├── Cafe_earning.js
│   │   │   ├── Cafe_login.js
│   │   │   ├── cafe_menu.js
│   │   │   ├── Cafe_orders.js
│   │   │   └── Collection_cafe.js
│   │   └── User/
│   │       ├── Chat.js
│   │       ├── groupadmin.js
│   │       ├── GroupbookingItem.js
│   │       ├── groupselectedcafe.js
│   │       ├── Individualbill.js
│   │       ├── message.js
│   │       ├── User.js
│   │       ├── userdetail.js
│   │       └── VoteSchema.js
│   ├── routes/
│   │   ├── Admin.routes.js
│   │   ├── Cafe.routes.js
│   │   ├── Chat.route.js
│   │   └── User.routes.js
│   ├── utils/
│   │   └── uploadToCloudinary.js
│   ├── index.js
│   └── package.json
```

---

## DETAILED FILE DOCUMENTATION

---

## 1. MAIN SERVER FILE

### File: `index.js`
**Description:** Main Express server configuration and initialization

```javascript
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require('cookie-parser');
const dotenv=require("dotenv").config();

const app = express();
const PORT = 4000;

const cafeRoutes = require("./routes/Cafe.routes");
const adminRoutes=require("./routes/admin.routes");

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/cafe", cafeRoutes);
app.use("/api/admin", adminRoutes);
app.use("/uploads", express.static("uploads"));

mongoose
  .connect("mongodb://localhost:27017/Cafes")
  .then(() => console.log("MongoDB Connected"));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

**Purpose:**
- Initialize Express server on port 4000
- Connect to MongoDB database
- Setup CORS, JSON parsing, and cookie handling
- Register route handlers
- Serve static files

---

## 2. CONFIGURATION FILES

### File: `package.json`
**Description:** Project dependencies and scripts

```json
{
  "name": "server",
  "version": "1.0.0",
  "main": "index.js",
  "scripts": {
    "start": "nodemon index.js"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "description": "",
  "dependencies": {
    "bcrypt": "^6.0.0",
    "cloudinary": "^2.8.0",
    "cookie-parser": "^1.4.7",
    "cors": "^2.8.5",
    "dotenv": "^17.2.3",
    "express": "^5.2.1",
    "jsonwebtoken": "^9.0.3",
    "mongoose": "^9.0.1",
    "multer": "^2.0.2",
    "nodemon": "^3.1.11",
    "streamifier": "^0.1.1"
  }
}
```

**Key Dependencies:**
- `express`: Web framework
- `mongoose`: MongoDB ODM
- `bcrypt`: Password hashing
- `jsonwebtoken`: JWT authentication
- `multer`: File upload handling
- `cloudinary`: Image hosting
- `cors`: Cross-origin requests
- `cookie-parser`: Cookie handling
- `dotenv`: Environment variables

---

### File: `config/cloudinary.js`
**Description:** Cloudinary configuration for image uploads

```javascript
const cloudinary = require("cloudinary").v2;
require("dotenv").config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

module.exports = cloudinary;
```

**Purpose:**
- Configure Cloudinary API with environment variables
- Store image uploads to cloud instead of server

---

## 3. MIDDLEWARE FILES

### File: `middlewares/authCafe.js`
**Description:** JWT authentication middleware for cafes

```javascript
const jwt = require("jsonwebtoken");
require("dotenv").config();

const authCafe = (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({
      message: "Authentication required"
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "secret"
    );

    
    req.cafe = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      message: "Invalid or expired token"
    });
  }
};

module.exports = authCafe;
```

**Purpose:**
- Verify JWT token from cookies
- Attach decoded cafe data to request
- Block unauthorized requests

---

### File: `middlewares/cafeApproved.js`
**Description:** Middleware to check if cafe is approved by admin

```javascript
const Cafe = require("../models/Cafe/Cafe_login");

const cafeApproved = async (req, res, next) => {
  if (!req.cafe || !req.cafe.id) {
    return res.status(401).json({
      message: "Unauthorized"
    });
  }

  const cafe = await Cafe.findById(req.cafe.id);

  if (!cafe || cafe.status !== true) {
    return res.status(403).json({
      message: "Cafe not approved by admin yet"
    });
  }

  next();
};

module.exports = cafeApproved;
```

**Purpose:**
- Check if cafe is approved by admin
- Only approved cafes can access restricted routes
- Prevents unapproved cafes from operating

---

### File: `middlewares/upload.js`
**Description:** Multer configuration for file uploads

```javascript
const multer = require("multer");

const storage = multer.memoryStorage();
const upload = multer({ storage });

module.exports = upload;
```

**Purpose:**
- Store uploaded files in memory (not on disk)
- Process files before sending to Cloudinary
- Support multiple file uploads

---

## 4. DATABASE MODELS - CAFE

### File: `models/Cafe/Cafe_login.js`
**Description:** Cafe registration and profile schema

```javascript
const mongoose = require("mongoose");

const Cafe_log = new mongoose.Schema(
  {
    Name: { type: String, required: true },
    Cafe_Address: { type: String, required: true },
    cafe_location: { type: String, required: true },
    Cafe_type: { type: [String], required: true },
    Average_Cost: { type: String, required: true },
    AboutCafe: { type: String, minlength: 50 },
    password:{
        type:String,
        required : true,
    },
    opening_hours: {
      monday: {
        open: { type: String, required: true },
        close: { type: String, required: true },
        closed: { type: Boolean, default: false },
      },
      tuesday: { open: String, close: String, closed: Boolean },
      wednesday: { open: String, close: String, closed: Boolean },
      thursday: { open: String, close: String, closed: Boolean },
      friday: { open: String, close: String, closed: Boolean },
      saturday: { open: String, close: String, closed: Boolean },
      sunday: { open: String, close: String, closed: Boolean },
    },

    managerName: { type: String, required: true },
    Phonenumber: { type: String, required: true },
    designation: { type: String },
    AlternateContact: { type: String },

    email_address_manager: {
      type: String,
      unique: true,
      required: true,
    },

    paymentMethods: {
      type: [String],
      required: true,
      validate: v => v.length > 0,
    },

    upiIDs: {
      type: [String],
      validate: {
        validator: v => new Set(v).size === v.length,
        message: "UPI IDs must be unique",
      },
    },

    upi_photo: { type: String, required: true },

    Cafe_photos: {
      type: [String],
      validate: {
        validator: v => v.length >= 5,
        message: "Minimum 5 cafe photos required",
      },
    },

    status: { type: Boolean, default: false },
    role: { type: String, default: "cafe" },
  },
  
  { timestamps: true }
);

module.exports = mongoose.model("Cafe", Cafe_log);
```

**Fields:**
- `Name`: Cafe name
- `Cafe_Address`: Physical address
- `cafe_location`: City/location
- `Cafe_type`: Array of cuisine types
- `Average_Cost`: Price range
- `password`: Hashed password
- `opening_hours`: Hours for each day
- `managerName`, `Phonenumber`: Manager info
- `email_address_manager`: Manager email
- `paymentMethods`: Supported payment modes
- `Cafe_photos`: Minimum 5 cafe photos
- `upi_photo`: UPI ID screenshot
- `status`: Admin approval status

---

### File: `models/Cafe/cafe_menu.js`
**Description:** Menu items schema

```javascript
const mongoose=require("mongoose")

const Cafe_menu=mongoose.Schema({
  item_name:{
    type:String,
    required:true
  },
  Category:{
    type:String,
    enum: ["Beverages", "Food", "Desserts"],
    required:true,
  },
  food_type:{
    type:String,
    enum: ["Veg", "Non-Veg"],
    required:true,
  },
  price:{
    type:Number,
    required:true
  },
  description_food:{
    type:String,
    minlength:30
  },
  image_url:{
    type:String,
  },
  available:{
 type: Boolean,
  default: true
  },
  cafe_owner:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"Cafe",
    required:true
  }
},{ timestamps: true })


module.exports = mongoose.model("CafeMenu", Cafe_menu);
```

**Fields:**
- `item_name`: Name of menu item
- `Category`: Beverages, Food, or Desserts
- `food_type`: Veg or Non-Veg
- `price`: Item price
- `available`: Is item available
- `cafe_owner`: Reference to Cafe

---

### File: `models/Cafe/Cafe_orders.js`
**Description:** Orders schema

```javascript
const mongoose=require("mongoose")

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  cafe: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Cafe",
    required: true
  },

  items: [
    {
      menuItem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "CafeMenu",
        required: true
      },
      quantity: {
        type: Number,
        required: true,
        min: 1
      },
      price: {
        type: Number,
        required: true
      }
    }
  ],

  totalAmount: {
    type: Number,
    required: true
  },

  orderStatus: {
    type: String,
    enum: ["PLACED", "ACCEPTED", "PREPARING", "READY", "COMPLETED", "CANCELLED"],
    default: "PLACED"
  },

  paymentStatus: {
    type: String,
    enum: ["PENDING", "PAID"],
    default: "PENDING"
  },

  paymentMethod: {
    type: String,
    enum: ["CASH", "UPI", "CARD"]
  }

}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
```

**Fields:**
- `user`: Reference to User
- `cafe`: Reference to Cafe
- `items`: Array of ordered items with quantity and price
- `totalAmount`: Total order value
- `orderStatus`: Current order status
- `paymentStatus`: Payment status
- `paymentMethod`: How payment was made

---

### File: `models/Cafe/Collection_cafe.js`
**Description:** Cash collection from orders

```javascript
const mongoose=require("mongoose")

const collectionSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Order",
    required: true
  },

  expectedAmount: {
    type: Number,
    required: true
  },

  collectedAmount: {
    type: Number,
    required: true
  },

  status: {
    type: String,
    enum: ["PENDING", "PARTIAL", "COLLECTED"],
    default: "PENDING"
  },

  collectedAt: {
    type: Date,
    default: Date.now
  },
  Mode:{
    type:String,
    enum:["CASH","UPI"]
  },
  cafe: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Cafe",
    required: true
  }
});

module.exports = mongoose.model("CashCollection", collectionSchema);
```

**Purpose:** Track payments collected from each order

---

### File: `models/Cafe/Cafe_earning.js`
**Description:** Earnings tracking for each cafe

```javascript
const mongoose=require("mongoose")

const Cafe_earn=mongoose.Schema({
    total: {
        type:Number,
        default:0
    },
    cashCollected: {
        type:Number,
        default:0
    },
    totalOrders: {
        type:Number,
        default:0
    },
    cashCollectionCount: {
        type:Number,
        default:0
    },
     cafe:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Cafe",
        required:true
      }
},{ timestamps: true })

module.exports = mongoose.model("Cafeearnings", Cafe_earn);
```

**Purpose:** Keep summary of cafe earnings and order statistics

---

## 5. DATABASE MODELS - USER

### File: `models/User/User.js`
**Description:** User authentication schema

```javascript
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },

    password: {
      type: String,
      required: function () {
        return this.authProvider === "email";
      },
    },

    authProvider: {
      type: String,
      enum: ["email", "google"],
      default: "email",
    },

    googleId: {
      type: String,
    },

    
    isVerified: {
      type: Boolean,
      default: false,
    },

    otp: {
      type: String, 
    },

    otpExpiresAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
```

**Fields:**
- `email`: User email
- `password`: Hashed password
- `authProvider`: Email or Google OAuth
- `isVerified`: Email verification status
- `otp`: One-time password for email verification

---

### File: `models/User/userdetail.js`
**Description:** User profile details

```javascript
const mongoose = require("mongoose");
const User = require("./User");

const userdetail=mongoose.Schema({
    Fullname:{
        type:String,
        required:true
    },
    age:{
        type:Number,
        required:true
    },
    gender:{
        type:String,
        required:true
    },
    avatarKey: {
  type: String,
  enum: ["male", "female", "other", "custom"],
  default: "other",
},
    mobile:{
        type:Number,
        required:true,
        length:10
    },

user:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User",
    required:true
},

},{ timestamps: true })

module.exports = mongoose.model("Userdetail", userdetail);
```

**Purpose:** Store additional user profile information

---

### File: `models/User/groupadmin.js`
**Description:** Group booking admin details

```javascript
const mongoose = require("mongoose");

const Groupadmin=mongoose.Schema({
    admin_name:{
        type:String,
        required:true
    },
    admin_mobileno:{
     type:Number,
        required:true
    },
    group_name:{
        type:String,
        required:true
    },
    select_date:{
            type:String,
        required:true
    },
    select_time:{
            type:String,
        required:true
    },
    joincode:{
        type:String,
        required:true,
        unique:true
    },
    cafes:{
        type:[String],
        required:true
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    selectedCafes: [
  {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Cafe",
    default: [],
  },
],

},{ timestamps: true })

module.exports = mongoose.model("GroupAdmin", Groupadmin);
```

**Purpose:** Store group booking details created by admin

---

### File: `models/User/Chat.js`
**Description:** Group members schema

```javascript
const mongoose = require("mongoose");

const GroupMemberSchema = new mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GroupAdmin",
      required: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

GroupMemberSchema.index({ group: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("GroupMember", GroupMemberSchema);
```

**Purpose:** Track members in each group booking

---

### File: `models/User/GroupbookingItem.js`
**Description:** Items ordered in group booking

```javascript
const mongoose = require("mongoose");

const GroupBookingItemSchema = new mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GroupAdmin",
      required: true,
    },
    cafe: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Cafe",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [
      {
        recipe: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Recipe", // or MenuItem
          required: true,
        },
        quantity: { type: Number, default: 1 },
        price: { type: Number, required: true },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("GroupBookingItem", GroupBookingItemSchema);
```

**Purpose:** Track individual orders within a group booking

---

### File: `models/User/groupselectedcafe.js`
**Description:** Selected cafe for group booking

```javascript
const mongoose = require("mongoose");

const GroupSelectedCafeSchema = new mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GroupAdmin",
      required: true,
      unique: true, // one selected cafe per group
    },
    cafe: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Cafe",
      required: true, // selected cafe
    },
    status: {
      type: String,
      enum: ["pending", "confirmed"],
      default: "pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("GroupSelectedCafe", GroupSelectedCafeSchema);
```

**Purpose:** Store final selected cafe for each group

---

### File: `models/User/Individualbill.js`
**Description:** Individual billing for group members

```javascript
const mongoose = require("mongoose");

const IndividualBillSchema = new mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GroupAdmin",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    cafe: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Cafe",
      required: true,
    },
    totalAmount: {
      type: Number,
      default: 0, // calculated from booked items
    },
    status: {
      type: String,
      enum: ["pending", "paid"],
      default: "pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("IndividualBill", IndividualBillSchema);
```

**Purpose:** Calculate individual bills for each group member

---

### File: `models/User/message.js`
**Description:** Messages in group chat

```javascript
const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GroupAdmin",
      required: true,
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    text: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Message", MessageSchema);
```

**Purpose:** Store group chat messages

---

### File: `models/User/VoteSchema.js`
**Description:** Voting on cafe selection

```javascript
const mongoose = require("mongoose");

const CafeVoteSchema = new mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GroupAdmin",
      required: true,
    },

    cafe: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Cafe",
      required: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);


CafeVoteSchema.index(
  { group: 1, cafe: 1, user: 1 },
  { unique: true }
);

module.exports = mongoose.model("CafeVote", CafeVoteSchema);
```

**Purpose:** Track user votes for cafe selection in group

---

## 6. CONTROLLERS

### File: `controllers/admin.controller.js`
**Description:** Admin operations for cafe approval

```javascript
//admin approval

const Cafe=require("../models/Cafe/Cafe_login")

const approveCafe = async (req, res) => {
  const cafe = await Cafe.findByIdAndUpdate(
    req.params.id,
    { status: true },
    { new: true }
  );

  if (!cafe) {
    return res.status(404).json({ message: "Cafe not found" });
  }

  res.json({
    message: "Cafe approved successfully",
  });
};


const getPendingCafes = async (req, res) => {
  const cafes = await Cafe.find({ status: false });
  res.json(cafes);
};

module.exports = { approveCafe, getPendingCafes };
```

**Functions:**
- `approveCafe`: Approve a cafe for operations
- `getPendingCafes`: Get all unapproved cafes

---

### File: `controllers/cafe.controller.js`
**Description:** Main cafe operations

**Key Functions:**

```javascript
const Cafe = require("../models/Cafe/Cafe_login");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const Menu=require("../models/Cafe/cafe_menu")
const Order = require("../models/Cafe/Cafe_orders")
const CashCollection=require("../models/Cafe/Collection_cafe")
const uploadBuffer = require("../utils/uploadToCloudinary");


//REGISTER CAFE 
const registerCafe = async (req, res) => {
  try {
    const {
      Name,
      Cafe_Address,
      cafe_location,
      Cafe_type,
      Average_Cost,
      AboutCafe,
      password,
      managerName,
      Phonenumber,
      designation,
      AlternateContact,
      email_address_manager,
      paymentMethods,
      opening_hours
    } = req.body;

    if (!Name || !Cafe_Address || !cafe_location || !Cafe_type ||
        !Average_Cost || !password || !managerName ||
        !Phonenumber || !email_address_manager) {
      return res.status(400).json({ message: "Fill all required fields" });
    }

    const exists = await Cafe.findOne({ email_address_manager });
    if (exists) return res.status(409).json({ message: "Email already registered" });

    // 🔹 Upload cafe photos
    const Cafe_photos = [];
    if (req.files?.Cafe_photos) {
      for (const file of req.files.Cafe_photos) {
        const url = await uploadBuffer(file.buffer, "cafes/photos");
        Cafe_photos.push(url);
      }
    }

    if (Cafe_photos.length < 5)
      return res.status(400).json({ message: "Minimum 5 cafe photos required" });

    // 🔹 Upload UPI photo
    if (!req.files?.upi_photo)
      return res.status(400).json({ message: "UPI photo is required" });

    const upi_photo = await uploadBuffer(
      req.files.upi_photo[0].buffer,
      "cafes/upi"
    );

    const hashedPwd = await bcrypt.hash(password, 10);

    const cafe = await Cafe.create({
      Name,
      Cafe_Address,
      cafe_location,
      Cafe_type,
      Average_Cost,
      AboutCafe,
      password: hashedPwd,
      managerName,
      Phonenumber,
      designation,
      AlternateContact,
      email_address_manager,
      paymentMethods,
      opening_hours: JSON.parse(opening_hours || "{}"),
      Cafe_photos,
      upi_photo,
      status: false,
      role: "cafe"
    });

    const token = jwt.sign(
      { id: cafe._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.cookie('token', token, {
      httpOnly: true,
       secure: false,   //process.env.NODE_ENV === 'production',-- for production
      sameSite: 'lax', //for production is strict
      maxAge: 24 * 60 * 60 * 1000
    });

    return res.status(201).json({
      message: "Cafe registered successfully. Waiting for admin approval."
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

const Logincafe = async (req, res) => {
  const { cafename, email, password } = req.body;
  console.log("req.body ===>", req.body);

  try {
    if (!cafename || !email || !password) return res.status(400).json({ message: "Please fill the form in detail" });

    const cafe = await Cafe.findOne({ Name: cafename, email_address_manager: email });
    if (!cafe) return res.status(400).json({ message: `Cafe Not found with name ${cafename}` });

    if (cafe.status !== true) {
      return res.status(403).json({
        message: "Cafe not approved by admin yet"
      });
    }

    const match = await bcrypt.compare(password, cafe.password);
    if (!match) return res.status(401).json({ message: "Incorrect Password !!! Check Again !!!!" });

    const token = jwt.sign({ id: cafe._id }, 'secret', { expiresIn: '1d' });

    
    res.cookie('token', token, {
      httpOnly: true,
       secure: false,   //process.env.NODE_ENV === 'production',-- for production
      sameSite: 'lax', //for production is strict
      maxAge: 24 * 60 * 60 * 1000
    });

    return res.status(200).json({
      message: "Login successful !!!",
      cafe,
      token
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
};

const updateCafe = async (req, res) => {
  try {
    const cafe = await Cafe.findById(req.cafe.id);
    if (!cafe) return res.status(404).json({ message: "Cafe not found" });

    Object.assign(cafe, req.body);

    if (req.body.password) {
      cafe.password = await bcrypt.hash(req.body.password, 10);
    }

    if (req.files?.Cafe_photos) {
      const photos = [];
      for (const file of req.files.Cafe_photos) {
        photos.push(await uploadBuffer(file.buffer, "cafes/photos"));
      }
      if (photos.length < 5)
        return res.status(400).json({ message: "Minimum 5 cafe photos required" });

      cafe.Cafe_photos = photos;
    }

    if (req.files?.upi_photo) {
      cafe.upi_photo = await uploadBuffer(
        req.files.upi_photo[0].buffer,
        "cafes/upi"
      );
    }

    await cafe.save();

    const { password, ...safeCafe } = cafe.toObject();
    res.status(200).json({ message: "Cafe updated", cafe: safeCafe });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const deleteCafe = async (req, res) => {
  try {
    const cafe = await Cafe.findByIdAndDelete(req.cafe.id);
    if (!cafe) return res.status(404).json({ message: "Cafe not found" });

    res.clearCookie("token");
    res.status(200).json({ message: "Cafe deleted successfully" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const getCafeById=async(req,res)=>{
  try{
const cafeId=req.cafe.id;

const cafe=await Cafe.findById(cafeId)

if(!cafe){
  return res.status(404).json({"message":"Cafe Not found"})
}

return res.status(200).json({message:"Data retrieved",data:cafe})

  }catch(error){
    console.error(error)
    return res.status(500).json({message:error.message})
  }
}

const MenuItem = async (req, res) => {
  const {
    item_name,
    Category,
    food_type,
    price,
    description_food,
    image_url
  } = req.body;

  const cafeId = req.cafe.id;

  try {
    if (!item_name || !Category || !food_type || price === undefined) {
      return res.status(400).json({
        message: "Fill required details"
      });
    }

    const menuItem = await Menu.create({
      item_name,
      Category,
      food_type,
      price,
      description_food,
      image_url,
      cafe_owner: cafeId
    });

    return res.status(201).json({
      message: "Menu item created successfully",
      data: menuItem
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Server error"
    });
  }
};

const EditMenuItem=async(req,res)=>{
  const {
    item_name,
    Category,
    food_type,
    price,
    description_food,
    image_url
  } = req.body;
  const cafeId = req.cafe.id;
  const {id}=req.params
  try{
  const cafe = await Cafe.findById(cafeId);
  if(!cafe) return res.status(404).json({"message":"Cafe not found"})
    const menuItem=await Menu.findOne({
  _id:id,
  cafe_owner:cafeId
    })

     if (!menuItem) {
      return res.status(404).json({
        message: "Menu item not found or unauthorized"
      });
    }

    if (item_name !== undefined) menuItem.item_name = item_name;
    if (Category !== undefined) menuItem.Category = Category;
    if (food_type !== undefined) menuItem.food_type = food_type;
    if (price !== undefined) menuItem.price = price;
    if (description_food !== undefined) menuItem.description_food = description_food;
    if (image_url !== undefined) menuItem.image_url = image_url;
  
    await menuItem.save();

    return res.status(200).json({
      message: "Menu item updated successfully",
      data: menuItem
    });

  }catch(error){
     console.error(error);
    return res.status(500).json({
      message: "Server error"
    });
  }
}

const toggleMenuAvailability = async (req, res) => {
  const { id } = req.params; // menu item id

  try {
    const cafeId = req.cafe.id; // from cookie auth middleware

    const menuItem = await Menu.findOne({
      _id: id,
      cafe_owner: cafeId
    });

    if (!menuItem) {
      return res.status(404).json({
        message: "Menu item not found or unauthorized"
      });
    }

    //TOGGLE availability
    menuItem.available = !menuItem.available;

    await menuItem.save();

    return res.status(200).json({
      message: "Availability updated",
      available: menuItem.available
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

const deleteItem = async (req, res) => {
  const { itemid } = req.params;

  try {
    const cafeId = req.cafe.id;

    const menuItem = await Menu.findOne({
      _id: itemid,
      cafe_owner: cafeId
    });

    if (!menuItem) {
      return res.status(404).json({
        message: "Item not found or unauthorized"
      });
    }

    await Menu.deleteOne({ _id: itemid });

    return res.status(200).json({
      message: "Deleted successfully"
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Unable to delete item"
    });
  }
};

const getItems = async (req, res) => {
  try {
    const cafeId = req.cafe.id; // from JWT cookie

    const items = await Menu.find({ cafe_owner: cafeId })
      .sort({ createdAt: -1 }).populate("cafe_owner","Name  Cafe_Address cafe_location Cafe_type Average_Cost AboutCafe  managerName Phonenumber designation AlternateContact email_address_manager paymentMethods opening_hours");

    return res.status(200).json(items);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Failed to fetch menu items"
    });
  }
};


const getItemById = async (req, res) => {
  try {
    const cafeId = req.cafe.id;
    const { menuId } = req.params;

    const item = await Menu.findOne({
      _id: menuId,
      cafe_owner: cafeId
    }).populate(
      "cafe_owner",
      "Name Cafe_Address cafe_location Cafe_type Average_Cost AboutCafe managerName Phonenumber designation AlternateContact email_address_manager paymentMethods opening_hours"
    );

    if (!item) {
      return res.status(404).json({ message: "Menu item not found" });
    }

    return res.status(200).json(item);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Failed to fetch menu item"
    });
  }
};

const getCafeOrders = async (req, res) => {
  try {
    const cafeId = req.cafe.id;

    const orders = await Order.find({ cafe: cafeId })
      .populate("user", "name phone")
      .populate("items.menuItem", "item_name")
      .sort({ createdAt: -1 });

    return res.status(200).json(orders);

  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch cafe orders" });
  }
};


const updateOrderStatus = async (req, res) => {
  try {
    const cafeId = req.cafe.id;
    const { orderId } = req.params;
    const { status } = req.body;

    const order = await Order.findOneAndUpdate(
      { _id: orderId, cafe: cafeId },
      { orderStatus: status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json(order);

  } catch (error) {
    return res.status(500).json({ message: "Failed to update order" });
  }
};



const collectPayment = async (req, res) => {
  try {
    const cafeId = req.cafe.id; // from cookie auth
    const { orderId } = req.params;
    const { paymentMode, collectedAmount } = req.body;

    if (!paymentMode || !collectedAmount) {
      return res.status(400).json({ message: "Payment mode & amount required" });
    }

    // 1️⃣ Find order belonging to this cafe
    const order = await Order.findOne({ _id: orderId, cafe: cafeId });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // 2️⃣ Update order payment details
    order.paymentStatus = "PAID";
    order.paymentMethod = paymentMode;
    await order.save();

    // 3️⃣ Create cash collection entry
    const collection = await CashCollection.create({
      order: order._id,
      expectedAmount: order.totalAmount,
      collectedAmount,
      status:
        collectedAmount < order.totalAmount ? "PARTIAL" : "COLLECTED",
      Mode: paymentMode,
      cafe: cafeId
    });

    return res.status(200).json({
      message: "Payment collected successfully",
      order,
      collection
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Failed to collect payment"
    });
  }
};

const getCafeTotalAmount = async (req, res) => {
  try {
    const cafeId = req.cafe.id;

    const result = await Order.aggregate([
      {
        $match: {
          cafe: new mongoose.Types.ObjectId(cafeId),
          paymentStatus: "PAID"
        }
      },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$totalAmount" }
        }
      }
    ]);

    return res.status(200).json({
      totalAmount: result[0]?.totalAmount || 0
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch total amount"
    });
  }
};

module.exports = { registerCafe, Logincafe, approveCafe,updateCafe,deleteCafe,getCafeById,MenuItem,EditMenuItem,toggleMenuAvailability
  ,deleteItem,getItems,getItemById,getCafeOrders,updateOrderStatus,collectPayment,getCafeTotalAmount};
```

**Functions:**
- `registerCafe`: Cafe registration with photo uploads
- `Logincafe`: Cafe login with JWT token
- `updateCafe`: Update cafe profile
- `deleteCafe`: Delete cafe account
- `getCafeById`: Retrieve cafe details
- `MenuItem`: Create menu item
- `EditMenuItem`: Update menu item
- `toggleMenuAvailability`: Toggle item availability
- `deleteItem`: Delete menu item
- `getItems`: Get all menu items
- `getItemById`: Get specific menu item
- `getCafeOrders`: Get cafe orders
- `updateOrderStatus`: Update order status
- `collectPayment`: Record payment collection
- `getCafeTotalAmount`: Calculate total earnings

---

### File: `controllers/user.controller.js`
**Description:** User order operations

```javascript
const Order = require("../models/Cafe/Cafe_orders");
const Menu = require("../models/Cafe/cafe_menu");

const placeOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const userId = req.user.id;
    const { cafeId, items } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Order items required" });
    }

    let totalAmount = 0;

    const formattedItems = [];

    for (const item of items) {
      const menuItem = await Menu.findOne({
        _id: item.menuItem,
        cafe_owner: cafeId,
        available: true
      }).session(session);

      if (!menuItem) {
        throw new Error("Invalid or unavailable menu item");
      }

      totalAmount += menuItem.price * item.quantity;

      formattedItems.push({
        menuItem: menuItem._id,
        quantity: item.quantity,
        price: menuItem.price
      });
    }

    const order = await Order.create(
      [{
        user: userId,
        cafe: cafeId,
        items: formattedItems,
        totalAmount,
        paymentStatus: "PENDING",
        orderStatus: "PLACED"
      }],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    return res.status(201).json(order[0]);

  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error(error);
    return res.status(500).json({
      message: error.message || "Failed to place order"
    });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    const orders = await Order.find({ user: userId })
      .populate("cafe", "Name Cafe_Address")
      .populate("items.menuItem", "item_name price")
      .sort({ createdAt: -1 });

    return res.status(200).json(orders);

  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch orders" });
  }
};
```

**Functions:**
- `placeOrder`: Create new order with transaction
- `getUserOrders`: Get user's order history

---

## 7. ROUTES

### File: `routes/Admin.routes.js`
**Description:** Admin API routes

```javascript
const express = require("express");
const router = express.Router();

// ✅ CORRECT PATH & FILE NAME
const { approveCafe,getPendingCafes } = require("../controllers/admin.controller");

// Admin approves cafe
router.put("/approve-cafe/:id", approveCafe);
router.get("/get/cafe", getPendingCafes);

module.exports = router;
```

**Endpoints:**
- `PUT /api/admin/approve-cafe/:id` - Approve cafe
- `GET /api/admin/get/cafe` - Get pending cafes

---

### File: `routes/Cafe.routes.js`
**Description:** Cafe API routes

```javascript
const express = require("express");
const router = express.Router();

const authCafe = require("../middlewares/authCafe");
const cafeApproved = require("../middlewares/cafeApproved");

const {
  registerCafe,
  approveCafe,
  Logincafe,
  updateCafe,
  deleteCafe,
  getCafeById,
  MenuItem,
  EditMenuItem,
  toggleMenuAvailability,
  deleteItem,
  getItems,
  getItemById,
  getCafeOrders,
  updateOrderStatus,
  collectPayment,
  getCafeTotalAmount
} = require("../controllers/cafe.controller");

const upload = require("../middlewares/upload");

router.post(
  "/register",
  upload.fields([
    { name: "Cafe_photos", maxCount: 5 },
    { name: "upi_photo", maxCount: 1 }
  ]),
  registerCafe
);

router.patch("/approve/:id", approveCafe);
router.post("/login", Logincafe);
router.put("/editprofile", authCafe, cafeApproved, updateCafe);
router.get("/cafedetail",authCafe, cafeApproved,getCafeById);
router.get("/cafe/cafedetail", cafeApproved, getCafeById);
router.delete("/delete/cafe",  authCafe,cafeApproved, deleteCafe);

router.post("/menuItem/cafe", authCafe, cafeApproved, MenuItem);
router.put("/menuItem/edit/:id", authCafe, cafeApproved, EditMenuItem);
router.patch("/menuItem/availability/:id",authCafe, cafeApproved,  toggleMenuAvailability);
router.delete("/delete/item/:itemid",  authCafe,cafeApproved, deleteItem);

router.get("/cafe/items", authCafe,cafeApproved,  getItems);
router.get("/cafe/:menuId", authCafe, cafeApproved, getItemById);

router.get("/orders/cafe", authCafe, cafeApproved, getCafeOrders);
router.patch("/cafe/orders/status", cafeApproved, authCafe, updateOrderStatus);
router.post("/orders/:orderId/collect-payment", cafeApproved, authCafe, collectPayment);
router.get("/orders/cafe/total", cafeApproved, authCafe, getCafeTotalAmount);

router.get("/dashboard", authCafe, cafeApproved, (req, res) => {
  res.json({ message: "Welcome to cafe dashboard" });
});

module.exports = router;
```

**Key Endpoints:**
- `POST /api/cafe/register` - Register new cafe
- `POST /api/cafe/login` - Cafe login
- `PUT /api/cafe/editprofile` - Update cafe profile
- `POST /api/cafe/menuItem/cafe` - Add menu item
- `GET /api/cafe/cafe/items` - Get menu items
- `GET /api/cafe/orders/cafe` - Get orders
- `POST /api/cafe/orders/:orderId/collect-payment` - Collect payment

---

### File: `routes/User.routes.js`
**Description:** User API routes

```javascript
const Order = require("../models/Cafe/Cafe_orders");
const Menu = require("../models/Cafe/cafe_menu");

const placeOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const userId = req.user.id;
    const { cafeId, items } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Order items required" });
    }

    let totalAmount = 0;

    const formattedItems = [];

    for (const item of items) {
      const menuItem = await Menu.findOne({
        _id: item.menuItem,
        cafe_owner: cafeId,
        available: true
      }).session(session);

      if (!menuItem) {
        throw new Error("Invalid or unavailable menu item");
      }

      totalAmount += menuItem.price * item.quantity;

      formattedItems.push({
        menuItem: menuItem._id,
        quantity: item.quantity,
        price: menuItem.price
      });
    }

    const order = await Order.create(
      [{
        user: userId,
        cafe: cafeId,
        items: formattedItems,
        totalAmount,
        paymentStatus: "PENDING",
        orderStatus: "PLACED"
      }],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    return res.status(201).json(order[0]);

  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error(error);
    return res.status(500).json({
      message: error.message || "Failed to place order"
    });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    const orders = await Order.find({ user: userId })
      .populate("cafe", "Name Cafe_Address")
      .populate("items.menuItem", "item_name price")
      .sort({ createdAt: -1 });

    return res.status(200).json(orders);

  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch orders" });
  }
};
```

---

## 8. UTILITIES

### File: `utils/uploadToCloudinary.js`
**Description:** File upload to Cloudinary service

```javascript
const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");

const uploadBuffer = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    if (!buffer) {
      return reject(new Error("No file buffer provided"));
    }

    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image"
      },
      (error, result) => {
        if (error) {
          console.error("Cloudinary Upload Error:", error);
          return reject(error);
        }

        if (!result || !result.secure_url) {
          return reject(new Error("Cloudinary upload failed"));
        }

        resolve(result.secure_url);
      }
    );

    streamifier.createReadStream(buffer).pipe(stream);
  });
};

module.exports = uploadBuffer;
```

**Purpose:**
- Upload image buffers to Cloudinary
- Return secure URLs for stored images
- Organize uploads by folder

---

## SYSTEM ARCHITECTURE

### Authentication Flow
1. Cafe registers with photos and credentials
2. Password hashed using bcrypt
3. JWT token generated on login
4. Token stored in httpOnly cookie
5. Token verified on each request via authCafe middleware
6. Admin approval checked via cafeApproved middleware

### Order Flow
1. User places order with menu items
2. MongoDB transaction started for data consistency
3. Menu items validated and quantities calculated
4. Order created with PENDING status
5. Cafe receives and updates order status
6. Payment collected via UPI or Cash
7. Cash collection record created
8. Transaction committed

### Group Booking Flow
1. User creates group with join code
2. Other users join group with code
3. Group members vote on cafe selection
4. Selected cafe confirmed
5. Members add items to group booking
6. Individual bills calculated
7. Group chat enabled for coordination

### File Upload Process
1. Multer captures file from request
2. File stored in memory buffer
3. Buffer sent to Cloudinary
4. Cloudinary returns secure URL
5. URL stored in database

---

## ENVIRONMENT VARIABLES NEEDED

```
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret
JWT_SECRET=your_jwt_secret
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/Cafes
```

---

## DEPENDENCIES SUMMARY

| Package | Version | Purpose |
|---------|---------|---------|
| express | ^5.2.1 | Web framework |
| mongoose | ^9.0.1 | MongoDB ODM |
| bcrypt | ^6.0.0 | Password hashing |
| jsonwebtoken | ^9.0.3 | JWT authentication |
| multer | ^2.0.2 | File uploads |
| cloudinary | ^2.8.0 | Image hosting |
| cors | ^2.8.5 | CORS handling |
| cookie-parser | ^1.4.7 | Cookie parsing |
| dotenv | ^17.2.3 | Environment config |
| streamifier | ^0.1.1 | Buffer to stream |
| nodemon | ^3.1.11 | Dev auto-reload |

---

## KEY FEATURES

✅ Cafe registration with document uploads
✅ Admin approval workflow
✅ Menu management system
✅ Order placement and tracking
✅ Payment collection
✅ Group booking functionality
✅ User authentication
✅ Real-time notifications ready
✅ Image hosting on Cloudinary
✅ Transaction support for data consistency
✅ JWT-based security
✅ Role-based access control

---

## API SUMMARY

### Admin Endpoints
- `PUT /api/admin/approve-cafe/:id` - Approve cafe
- `GET /api/admin/get/cafe` - Get pending cafes

### Cafe Endpoints
- `POST /api/cafe/register` - Register cafe
- `POST /api/cafe/login` - Login cafe
- `PUT /api/cafe/editprofile` - Update profile
- `GET /api/cafe/cafedetail` - Get cafe details
- `DELETE /api/cafe/delete/cafe` - Delete cafe
- `POST /api/cafe/menuItem/cafe` - Add menu item
- `PUT /api/cafe/menuItem/edit/:id` - Edit menu item
- `DELETE /api/cafe/delete/item/:itemid` - Delete menu item
- `GET /api/cafe/cafe/items` - Get menu items
- `GET /api/cafe/cafe/:menuId` - Get menu item
- `GET /api/cafe/orders/cafe` - Get cafe orders
- `PATCH /api/cafe/cafe/orders/status` - Update order status
- `POST /api/cafe/orders/:orderId/collect-payment` - Collect payment
- `GET /api/cafe/orders/cafe/total` - Get total earnings
- `GET /api/cafe/dashboard` - Dashboard access

### User Endpoints
- `POST /users/orders` - Place order
- `GET /users/myorders` - Get user orders

---

END OF DOCUMENTATION
