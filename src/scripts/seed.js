import "dotenv/config";
import crypto from "node:crypto";
import { ObjectId } from "mongodb";
import { hashPassword } from "better-auth/crypto";

import { connectDB, closeDB } from "../config/db.js";
import { User } from "../modules/user/user.model.js";
import { Crop } from "../modules/crop/crop.model.js";
import { Batch } from "../modules/batch/batch.model.js";
import { Order } from "../modules/order/order.model.js";
import { Payment } from "../modules/payment/payment.model.js";

const rid = () => crypto.randomBytes(12).toString("hex");
const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(12, 0, 0, 0);
  return date;
};

const IMAGES = {
  mango:
    "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=1200&q=80",
  lychee:
    "https://images.unsplash.com/photo-1622957461168-1c95bd56a5d8?auto=format&fit=crop&w=1200&q=80",
  rice:
    "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1200&q=80",
  honey:
    "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=1200&q=80",
  fish:
    "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80",
  chili:
    "https://images.unsplash.com/photo-1588252303782-cb80119abd2a?auto=format&fit=crop&w=1200&q=80",
  brinjal:
    "https://images.unsplash.com/photo-1615484477778-ca3b77940c25?auto=format&fit=crop&w=1200&q=80",
  watermelon:
    "https://images.unsplash.com/photo-1563114773-84221bd62daa?auto=format&fit=crop&w=1200&q=80",
  ghee:
    "https://images.unsplash.com/photo-1631451095765-2c91616fc9e6?auto=format&fit=crop&w=1200&q=80",
};

async function seed() {
  await connectDB();

  // Start from a clean slate so seed data is always consistent.
  await Promise.all([
    User.deleteMany({}),
    Crop.deleteMany({}),
    Batch.deleteMany({}),
    Order.deleteMany({}),
    Payment.deleteMany({}),
  ]);
  // BetterAuth auth collections
  const db = (await import("../config/db.js")).getDB();
  await Promise.all([
    db.collection("account").deleteMany({}),
    db.collection("session").deleteMany({}),
    db.collection("verification").deleteMany({}),
  ]);

  const now = new Date();

  const accountSpecs = [
    {
      key: "admin",
      name: "KrishiHaat Admin",
      email: "admin@krishihaat.com",
      password: "Admin@123",
      role: "admin",
      phone: "01711000000",
      district: "Dhaka",
      address: "KrishiHaat HQ, Gulshan, Dhaka",
      farmName: "",
      isVerified: true,
      image: "",
    },
    {
      key: "op1",
      name: "Rahim Uddin",
      email: "operator1@krishihaat.com",
      password: "Operator@123",
      role: "operator",
      phone: "01712000001",
      district: "Rajshahi",
      address: "Barind Orchard, Charghat, Rajshahi",
      farmName: "Barind Mango Growers",
      isVerified: true,
      image: "",
    },
    {
      key: "op2",
      name: "Karim Sheikh",
      email: "operator2@krishihaat.com",
      password: "Operator@123",
      role: "operator",
      phone: "01712000002",
      district: "Khulna",
      address: "Rupsha River Road, Khulna",
      farmName: "Khulna Fresh Agro Co-op",
      isVerified: true,
      image: "",
    },
    {
      key: "op3",
      name: "Salma Begum",
      email: "operator3@krishihaat.com",
      password: "Operator@123",
      role: "operator",
      phone: "01712000003",
      district: "Kishoreganj",
      address: "Haor Village, Kishoreganj",
      farmName: "Haor Fresh Fish Group",
      isVerified: false,
      image: "",
    },
    {
      key: "user1",
      name: "Nusrat Jahan",
      email: "user@krishihaat.com",
      password: "User@123",
      role: "user",
      phone: "01713000001",
      district: "Dhaka",
      address: "House 12, Road 5, Dhanmondi, Dhaka",
      farmName: "",
      isVerified: false,
      image: "",
    },
    {
      key: "user2",
      name: "Tanvir Ahmed",
      email: "buyer2@krishihaat.com",
      password: "User@123",
      role: "user",
      phone: "01713000002",
      district: "Chattogram",
      address: "Road 3, Agrabad, Chattogram",
      farmName: "",
      isVerified: false,
      image: "",
    },
  ];

  const users = {};
  for (const spec of accountSpecs) {
    // BetterAuth's MongoDB adapter uses ObjectId for user._id and account.userId.
    const _id = new ObjectId();
    const createdAt = new Date(now.getTime() - 30 * 24 * 3600 * 1000);
    await User.collection.insertOne({
      _id,
      name: spec.name,
      email: spec.email,
      emailVerified: true,
      image: spec.image,
      role: spec.role,
      phone: spec.phone,
      district: spec.district,
      address: spec.address,
      farmName: spec.farmName,
      isVerified: spec.isVerified,
      createdAt,
      updatedAt: createdAt,
    });
    const passwordHash = await hashPassword(spec.password);
    await db.collection("account").insertOne({
      _id: new ObjectId(),
      accountId: _id.toHexString(),
      providerId: "credential",
      userId: _id,
      password: passwordHash,
      createdAt,
      updatedAt: createdAt,
    });
    users[spec.key] = {
      _id,
      ...spec,
    };
  }

  const cropSpecs = [
    {
      name: "Himsagar Mango",
      category: "Fruit",
      season: "May to July",
      image: IMAGES.mango,
      description:
        "Rajshahi's famous Himsagar mango — fibreless, honey-sweet and hand-picked at peak ripeness.",
      isActive: true,
    },
    {
      name: "Fazli Mango",
      category: "Fruit",
      season: "June to August",
      image: IMAGES.mango,
      description:
        "Large, juicy late-season Fazli mangoes ideal for eating fresh and making traditional pickles.",
      isActive: true,
    },
    {
      name: "Bombai Lychee",
      category: "Fruit",
      season: "May to June",
      image: IMAGES.lychee,
      description:
        "Small-seeded, fragrant Bombai lychees packed with sweet juice and picked the same morning they ship.",
      isActive: true,
    },
    {
      name: "Chinigura Rice",
      category: "Rice & Grain",
      season: "November to January",
      image: IMAGES.rice,
      description:
        "Aromatic Chinigura rice from northern Bangladesh — perfect for polao, biryani and payesh.",
      isActive: true,
    },
    {
      name: "Sundarbans Honey",
      category: "Honey & Dairy",
      season: "April to June",
      image: IMAGES.honey,
      description:
        "Wild-flower honey collected by Sundarbans honey collectors, raw and unprocessed.",
      isActive: true,
    },
    {
      name: "Deshi Ghee",
      category: "Honey & Dairy",
      season: "Year-round",
      image: IMAGES.ghee,
      description:
        "Slow-churned pure cow-milk ghee with a rich nutty aroma, made in small village batches.",
      isActive: true,
    },
    {
      name: "Rui Fish",
      category: "Fish",
      season: "Year-round",
      image: IMAGES.fish,
      description:
        "Fresh pond-raised Rui fish, cleaned and cut on order day for the best taste.",
      isActive: true,
    },
    {
      name: "Green Chili",
      category: "Spice",
      season: "October to March",
      image: IMAGES.chili,
      description:
        "Small, fiery green chilies harvested daily from Khulna homestead farms.",
      isActive: true,
    },
    {
      name: "Brinjal",
      category: "Vegetable",
      season: "Year-round",
      image: IMAGES.brinjal,
      description:
        "Tender seedless brinjal from Rajshahi, great for bhorta, curry and grilling.",
      isActive: true,
    },
    {
      name: "Watermelon",
      category: "Fruit",
      season: "April to June",
      image: IMAGES.watermelon,
      description:
        "Sun-ripened sweet watermelon grown in the sandy riverbeds of Rajshahi.",
      isActive: true,
    },
    {
      name: "Black Rice",
      category: "Rice & Grain",
      season: "November to December",
      image: IMAGES.rice,
      description:
        "Nutty heirloom black rice — currently inactive until the next harvest season.",
      isActive: false,
    },
  ];

  const crops = {};
  for (const spec of cropSpecs) {
    const doc = await Crop.create({ ...spec, createdAt: now });
    crops[spec.name] = doc;
  }

  const opInfo = (key) => ({
    operatorName: users[key].name,
    operatorEmail: users[key].email,
    farmName: users[key].farmName,
  });

  const makeBatch = async (spec) => {
    const crop = crops[spec.crop];
    const doc = await Batch.create({
      cropId: crop._id,
      cropName: crop.name,
      category: crop.category,
      title: spec.title,
      description: spec.description,
      image: crop.image,
      district: spec.district,
      harvestDate: daysFromNow(spec.harvestInDays),
      totalKg: spec.totalKg,
      availableKg: spec.availableKg ?? spec.totalKg,
      pricePerKg: spec.pricePerKg,
      minOrderKg: spec.minOrderKg ?? 1,
      deliveryCharge: spec.deliveryCharge ?? 100,
      status: spec.status || "open",
      ...opInfo(spec.operator),
      createdAt: daysFromNow(-Math.abs(spec.createdAgo ?? 5)),
    });
    return doc;
  };

  const batches = {};
  batches.himsagar1 = await makeBatch({
    crop: "Himsagar Mango",
    title: "Rajshahi Himsagar Mango, early harvest",
    description:
      "Hand-picked at 80% ripeness from our Charghat orchards, packed in ventilated crates of 5-10 kg and delivered within 48 hours of harvest.",
    district: "Rajshahi",
    operator: "op1",
    harvestInDays: 18,
    totalKg: 2000,
    availableKg: 1500,
    pricePerKg: 120,
    minOrderKg: 5,
    deliveryCharge: 150,
    createdAgo: 2,
  });
  batches.himsagar2 = await makeBatch({
    crop: "Himsagar Mango",
    title: "Chapainawabganj Himsagar, premium orchard",
    description:
      "Our premium orchard lot — larger fruit, low fibre and sweet aroma. Most orders ship in a single consignment.",
    district: "Chapainawabganj",
    operator: "op1",
    harvestInDays: 24,
    totalKg: 1200,
    pricePerKg: 135,
    minOrderKg: 5,
    deliveryCharge: 150,
    createdAgo: 3,
  });
  batches.fazli = await makeBatch({
    crop: "Fazli Mango",
    title: "Rajshahi Fazli Mango, sweet & juicy",
    description:
      "Late-season Fazli mangoes perfect for fresh eating. Every crate is inspected for firmness before packing.",
    district: "Rajshahi",
    operator: "op1",
    harvestInDays: 30,
    totalKg: 1000,
    pricePerKg: 110,
    minOrderKg: 5,
    deliveryCharge: 140,
    createdAgo: 4,
  });
  batches.lychee = await makeBatch({
    crop: "Bombai Lychee",
    title: "Rajshahi Bombai Lychee, morning picked",
    description:
      "Fragrant red lychees picked at dawn, cooled and packed the same day. Best enjoyed within three days.",
    district: "Rajshahi",
    operator: "op1",
    harvestInDays: 12,
    totalKg: 600,
    pricePerKg: 180,
    minOrderKg: 2,
    deliveryCharge: 120,
    createdAgo: 5,
  });
  batches.honey1 = await makeBatch({
    crop: "Sundarbans Honey",
    title: "Sundarbans Natural Honey, raw & unprocessed",
    description:
      "Collected from wild flower blooms in the Sundarbans this season. Bottled without heating or sugar syrup.",
    district: "Khulna",
    operator: "op2",
    harvestInDays: 16,
    totalKg: 400,
    pricePerKg: 650,
    minOrderKg: 1,
    deliveryCharge: 100,
    createdAgo: 1,
  });
  batches.rui = await makeBatch({
    crop: "Rui Fish",
    title: "Khulna Rui Fish, pond fresh",
    description:
      "Live-weight Rui fish from our seasonal ponds, cleaned and cut the morning of dispatch.",
    district: "Khulna",
    operator: "op2",
    harvestInDays: 10,
    totalKg: 500,
    pricePerKg: 320,
    minOrderKg: 2,
    deliveryCharge: 120,
    createdAgo: 3,
  });
  batches.rice1 = await makeBatch({
    crop: "Chinigura Rice",
    title: "Naogaon Chinigura Rice, aromatic harvest",
    description:
      "Single-origin aromatic Chinigura rice milled this week. Ideal for polao, biryani and festive payesh.",
    district: "Naogaon",
    operator: "op1",
    harvestInDays: 35,
    totalKg: 3000,
    pricePerKg: 95,
    minOrderKg: 10,
    deliveryCharge: 160,
    createdAgo: 5,
  });
  batches.chili = await makeBatch({
    crop: "Green Chili",
    title: "Khulna Hot Green Chili",
    description:
      "Fiery small green chilies picked fresh every morning from homestead gardens around Khulna.",
    district: "Khulna",
    operator: "op2",
    harvestInDays: 9,
    totalKg: 300,
    pricePerKg: 70,
    minOrderKg: 2,
    deliveryCharge: 90,
    createdAgo: 2,
  });
  batches.brinjal = await makeBatch({
    crop: "Brinjal",
    title: "Rajshahi Seedless Brinjal",
    description:
      "Glossy, tender seedless brinjal — perfect for bhorta and grilling. Packed in 5 kg baskets.",
    district: "Rajshahi",
    operator: "op1",
    harvestInDays: 13,
    totalKg: 800,
    pricePerKg: 45,
    minOrderKg: 5,
    deliveryCharge: 100,
    createdAgo: 4,
  });
  batches.ghee = await makeBatch({
    crop: "Deshi Ghee",
    title: "Sundarbans Deshi Ghee, small batch",
    description:
      "Slow-cooked pure cow-milk ghee from our cooperative dairy. This small batch is completely pre-ordered.",
    district: "Khulna",
    operator: "op2",
    harvestInDays: 20,
    totalKg: 200,
    availableKg: 0,
    pricePerKg: 900,
    minOrderKg: 1,
    deliveryCharge: 100,
    createdAgo: 6,
  });
  batches.watermelon = await makeBatch({
    crop: "Watermelon",
    title: "Rajshahi Riverbed Watermelon",
    description:
      "Sweet, red-fleshed watermelons grown on sandy char land beside the Padma river.",
    district: "Rajshahi",
    operator: "op1",
    harvestInDays: 15,
    totalKg: 1500,
    pricePerKg: 35,
    minOrderKg: 10,
    deliveryCharge: 130,
    createdAgo: 3,
  });
  batches.dispatchedMango = await makeBatch({
    crop: "Himsagar Mango",
    title: "Rajshahi Himsagar, first lot (dispatched)",
    description:
      "First harvest lot of the season, already dispatched to buyers with confirmed pre-orders.",
    district: "Rajshahi",
    operator: "op1",
    harvestInDays: 3,
    totalKg: 800,
    availableKg: 500,
    pricePerKg: 115,
    minOrderKg: 5,
    deliveryCharge: 150,
    status: "dispatched",
    createdAgo: 12,
  });
  batches.deliveredHoney = await makeBatch({
    crop: "Sundarbans Honey",
    title: "Sundarbans Honey, spring batch (delivered)",
    description:
      "Spring Sundarbans honey batch delivered to early buyers across Dhaka and Chattogram.",
    district: "Khulna",
    operator: "op2",
    harvestInDays: -6,
    totalKg: 100,
    availableKg: 40,
    pricePerKg: 620,
    minOrderKg: 1,
    deliveryCharge: 100,
    status: "delivered",
    createdAgo: 20,
  });
  batches.deliveredRice = await makeBatch({
    crop: "Chinigura Rice",
    title: "Rajshahi Chinigura Rice, winter harvest (delivered)",
    description:
      "Winter aromatic rice harvest delivered to families and restaurants before the season rush.",
    district: "Rajshahi",
    operator: "op1",
    harvestInDays: -18,
    totalKg: 1000,
    availableKg: 400,
    pricePerKg: 92,
    minOrderKg: 10,
    deliveryCharge: 150,
    status: "delivered",
    createdAgo: 26,
  });
  batches.lycheeCancelled = await makeBatch({
    crop: "Bombai Lychee",
    title: "Rajshahi Lychee, storm affected (cancelled)",
    description:
      "This batch was cancelled after a storm damaged the orchard. Paid orders are marked refund pending.",
    district: "Rajshahi",
    operator: "op1",
    harvestInDays: 8,
    totalKg: 500,
    pricePerKg: 170,
    minOrderKg: 2,
    deliveryCharge: 120,
    status: "cancelled",
    createdAgo: 10,
  });

  let tranCounter = 1;
  const makeTranId = () => `KH-SEED-${String(tranCounter++).padStart(4, "0")}`;

  const createOrderWithPayment = async ({
    batch,
    buyerKey,
    quantityKg,
    status,
    paymentStatus,
    paymentStatusRecord,
    cardType = "bKash",
    deliveryDistrict,
    deliveryAddress,
    daysAgo = 2,
  }) => {
    const buyer = users[buyerKey];
    const totalAmount =
      quantityKg * batch.pricePerKg + batch.deliveryCharge;
    const tranId = makeTranId();
    const createdAt = new Date(now.getTime() - daysAgo * 24 * 3600 * 1000);

    const order = await Order.create({
      batchId: batch._id,
      batchTitle: batch.title,
      cropName: batch.cropName,
      cropCategory: batch.category,
      image: batch.image,
      harvestDate: batch.harvestDate,
      operatorEmail: batch.operatorEmail,
      farmName: batch.farmName,
      buyerId: buyer._id,
      buyerName: buyer.name,
      buyerEmail: buyer.email,
      buyerPhone: buyer.phone,
      deliveryAddress: deliveryAddress || buyer.address,
      deliveryDistrict: deliveryDistrict || buyer.district,
      quantityKg,
      pricePerKg: batch.pricePerKg,
      deliveryCharge: batch.deliveryCharge,
      totalAmount,
      status,
      paymentStatus,
      tranId,
      createdAt,
    });

    if (paymentStatusRecord) {
      await Payment.create({
        orderId: order._id,
        batchId: batch._id,
        tranId,
        valId:
          paymentStatusRecord === "VALID"
            ? `SEEDVAL${String(tranCounter).padStart(4, "0")}`
            : "",
        amount: totalAmount,
        currency: "BDT",
        status: paymentStatusRecord,
        cardType: paymentStatusRecord === "VALID" ? cardType : "",
        buyerEmail: buyer.email,
        operatorEmail: batch.operatorEmail,
        cropName: batch.cropName,
        cropCategory: batch.category,
        gatewayResponse: { seeded: true },
        createdAt: new Date(createdAt.getTime() + 3600 * 1000),
      });
    }
    return order;
  };

  // Confirmed paid orders on open batch 1 (remaining 1500 available)
  await createOrderWithPayment({
    batch: batches.himsagar1,
    buyerKey: "user1",
    quantityKg: 200,
    status: "confirmed",
    paymentStatus: "paid",
    paymentStatusRecord: "VALID",
    cardType: "bKash",
    daysAgo: 2,
  });
  await createOrderWithPayment({
    batch: batches.himsagar1,
    buyerKey: "user2",
    quantityKg: 300,
    status: "confirmed",
    paymentStatus: "paid",
    paymentStatusRecord: "VALID",
    cardType: "VISA",
    daysAgo: 1,
  });

  // Pending unpaid order on open batch 4 (lychee)
  await createOrderWithPayment({
    batch: batches.lychee,
    buyerKey: "user1",
    quantityKg: 10,
    status: "pending",
    paymentStatus: "unpaid",
    daysAgo: 1,
  });

  // Sold-out open batch 10 (ghee): 200 kg fully pre-ordered
  await createOrderWithPayment({
    batch: batches.ghee,
    buyerKey: "user1",
    quantityKg: 80,
    status: "confirmed",
    paymentStatus: "paid",
    paymentStatusRecord: "VALID",
    cardType: "Mastercard",
    daysAgo: 5,
  });
  await createOrderWithPayment({
    batch: batches.ghee,
    buyerKey: "user2",
    quantityKg: 120,
    status: "confirmed",
    paymentStatus: "paid",
    paymentStatusRecord: "VALID",
    cardType: "bKash",
    daysAgo: 4,
  });

  // Dispatched batch (200 kg sold? total 800, sold 300 -> available 500)
  await createOrderWithPayment({
    batch: batches.dispatchedMango,
    buyerKey: "user1",
    quantityKg: 100,
    status: "dispatched",
    paymentStatus: "paid",
    paymentStatusRecord: "VALID",
    cardType: "bKash",
    daysAgo: 10,
  });
  await createOrderWithPayment({
    batch: batches.dispatchedMango,
    buyerKey: "user2",
    quantityKg: 200,
    status: "dispatched",
    paymentStatus: "paid",
    paymentStatusRecord: "VALID",
    cardType: "VISA",
    daysAgo: 9,
  });

  // Delivered honey batch (60 kg sold of 100)
  await createOrderWithPayment({
    batch: batches.deliveredHoney,
    buyerKey: "user1",
    quantityKg: 20,
    status: "delivered",
    paymentStatus: "paid",
    paymentStatusRecord: "VALID",
    cardType: "bKash",
    daysAgo: 16,
  });
  await createOrderWithPayment({
    batch: batches.deliveredHoney,
    buyerKey: "user2",
    quantityKg: 40,
    status: "delivered",
    paymentStatus: "paid",
    paymentStatusRecord: "VALID",
    cardType: "Mastercard",
    daysAgo: 15,
  });

  // Delivered rice batch (600 kg sold of 1000)
  await createOrderWithPayment({
    batch: batches.deliveredRice,
    buyerKey: "user1",
    quantityKg: 300,
    status: "delivered",
    paymentStatus: "paid",
    paymentStatusRecord: "VALID",
    cardType: "VISA",
    daysAgo: 22,
  });
  await createOrderWithPayment({
    batch: batches.deliveredRice,
    buyerKey: "user2",
    quantityKg: 300,
    status: "delivered",
    paymentStatus: "paid",
    paymentStatusRecord: "VALID",
    cardType: "bKash",
    daysAgo: 21,
  });

  // Cancelled batch: confirmed paid order became cancelled / refund_pending
  await createOrderWithPayment({
    batch: batches.lycheeCancelled,
    buyerKey: "user1",
    quantityKg: 50,
    status: "cancelled",
    paymentStatus: "refund_pending",
    paymentStatusRecord: "VALID",
    cardType: "bKash",
    daysAgo: 8,
  });

  // Failed and cancelled payment records for payment history filters
  await createOrderWithPayment({
    batch: batches.watermelon,
    buyerKey: "user2",
    quantityKg: 20,
    status: "failed",
    paymentStatus: "unpaid",
    paymentStatusRecord: "FAILED",
    daysAgo: 3,
  });
  await createOrderWithPayment({
    batch: batches.brinjal,
    buyerKey: "user1",
    quantityKg: 10,
    status: "failed",
    paymentStatus: "unpaid",
    paymentStatusRecord: "CANCELLED",
    daysAgo: 2,
  });

  console.log("Seed complete:");
  console.log(`  Users: ${accountSpecs.length}`);
  console.log(`  Crops: ${cropSpecs.length}`);
  console.log(`  Batches: ${Object.keys(batches).length}`);
  console.log(`  Orders: ${await Order.countDocuments()}`);
  console.log(`  Payments: ${await Payment.countDocuments()}`);
  console.log("");
  console.log("Demo accounts:");
  console.log("  Admin:    admin@krishihaat.com / Admin@123");
  console.log("  Operator: operator1@krishihaat.com / Operator@123 (verified)");
  console.log("  Operator: operator2@krishihaat.com / Operator@123 (verified)");
  console.log("  Operator: operator3@krishihaat.com / Operator@123 (unverified)");
  console.log("  User:     user@krishihaat.com / User@123");
  console.log("  User:     buyer2@krishihaat.com / User@123");
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDB();
  });
