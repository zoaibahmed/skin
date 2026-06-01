import mongoose, { Schema } from 'mongoose';

// 1. User / Customer Schema
const AddressSchema = new Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  line1: { type: String, required: true },
  line2: { type: String },
  city: { type: String, required: true },
  state: { type: String, required: true },
  postalCode: { type: String, required: true },
  country: { type: String, default: 'US' },
  phone: { type: String },
  isDefault: { type: Boolean, default: false }
});

const UserSchema = new Schema({
  email: { type: String, required: true, unique: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  role: { type: String, enum: ['admin', 'staff', 'customer'], default: 'customer' },
  phone: { type: String },
  password: { type: String, required: false },
  avatarUrl: { type: String },
  loyaltyPoints: { type: Number, default: 0 },
  addresses: [AddressSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// 2. Service Schema
const ServiceSchema = new Schema({
  category: { type: String, required: true }, // e.g., 'Facials', 'Anti-Aging'
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  benefits: [{ type: String }],
  durationMinutes: { type: Number, required: true },
  price: { type: Number, required: true },
  imageUrl: { type: String },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

// 3. Product Schema
const ProductSchema = new Schema({
  category: { type: String, required: true }, // e.g., 'Cleansers', 'Serums'
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  ingredients: { type: String },
  benefits: [{ type: String }],
  directions: { type: String },
  price: { type: Number, required: true },
  salePrice: { type: Number },
  sku: { type: String, unique: true },
  isActive: { type: Boolean, default: true },
  collectionName: { type: String, default: 'Standard' }, // e.g., 'ES Naturals Collection'
  imageUrl: { type: String },
  imageUrls: [{ type: String }],
  quantity: { type: Number, default: 0 }, // inventory stock level
  lowStockThreshold: { type: Number, default: 5 },
  createdAt: { type: Date, default: Date.now }
});

// 4. Order Schema
const OrderItemSchema = new Schema({
  productId: { type: Schema.Types.ObjectId, ref: 'Product' },
  name: { type: String, required: true },
  slug: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true }
});

const OrderSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  guestEmail: { type: String },
  guestFirstName: { type: String },
  guestLastName: { type: String },
  status: { type: String, enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
  subtotal: { type: Number, required: true },
  discountAmount: { type: Number, default: 0 },
  taxAmount: { type: Number, default: 0 },
  shippingAmount: { type: Number, default: 0 },
  total: { type: Number, required: true },
  shippingAddress: {
    firstName: String,
    lastName: String,
    line1: String,
    line2: String,
    city: String,
    state: String,
    postalCode: String,
    country: String,
    phone: String
  },
  stripePaymentIntentId: { type: String },
  couponCode: { type: String },
  items: [OrderItemSchema],
  createdAt: { type: Date, default: Date.now }
});

// 5. Appointment Schema
const AppointmentSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  serviceId: { type: Schema.Types.ObjectId, ref: 'Service', required: true },
  serviceName: { type: String, required: true },
  appointmentDate: { type: String, required: true }, // YYYY-MM-DD
  appointmentTime: { type: String, required: true }, // HH:MM
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled', 'completed'], default: 'pending' },
  notes: { type: String },
  vagaroAppointmentId: { type: String },
  createdAt: { type: Date, default: Date.now }
});

// 6. Review Schema
const ReviewSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  productId: { type: Schema.Types.ObjectId, ref: 'Product' },
  serviceId: { type: Schema.Types.ObjectId, ref: 'Service' },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  reviewerName: { type: String, required: true },
  isApproved: { type: Boolean, default: false },
  source: { type: String, enum: ['site', 'google', 'facebook'], default: 'site' },
  createdAt: { type: Date, default: Date.now }
});

// 7. Before After Gallery Schema
const BeforeAfterSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String },
  category: { type: String }, // Acne, Anti-Aging
  beforeImageUrl: { type: String, required: true },
  afterImageUrl: { type: String, required: true },
  treatmentDuration: { type: String },
  createdAt: { type: Date, default: Date.now }
});

// 8. Contact Message Schema
const ContactMessageSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  subject: { type: String, default: 'General Inquiry' },
  message: { type: String, required: true },
  status: { type: String, enum: ['unread', 'read', 'replied'], default: 'unread' },
  createdAt: { type: Date, default: Date.now }
});

// 11. Chat Message Schema
const ChatMessageSchema = new Schema({
  appointmentId: { type: Schema.Types.ObjectId, ref: 'Appointment', required: true },
  senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  senderRole: { type: String, enum: ['customer', 'admin'], required: true },
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

// 9. Newsletter Subscriber Schema
const NewsletterSchema = new Schema({
  email: { type: String, required: true, unique: true },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

// 10. Settings Schema
const SettingsSchema = new Schema({
  key: { type: String, required: true, unique: true },
  value: { type: Schema.Types.Mixed, required: true },
  updatedAt: { type: Date, default: Date.now }
});

// Caching and Compiling Models
export const User = mongoose.models.User || mongoose.model('User', UserSchema);
export const Service = mongoose.models.Service || mongoose.model('Service', ServiceSchema);
export const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema);
export const Order = mongoose.models.Order || mongoose.model('Order', OrderSchema);
export const Appointment = mongoose.models.Appointment || mongoose.model('Appointment', AppointmentSchema);
export const Review = mongoose.models.Review || mongoose.model('Review', ReviewSchema);
export const BeforeAfter = mongoose.models.BeforeAfter || mongoose.model('BeforeAfter', BeforeAfterSchema);
export const ContactMessage = mongoose.models.ContactMessage || mongoose.model('ContactMessage', ContactMessageSchema);
export const ChatMessage = mongoose.models.ChatMessage || mongoose.model('ChatMessage', ChatMessageSchema);
export const Newsletter = mongoose.models.Newsletter || mongoose.model('Newsletter', NewsletterSchema);
export const Settings = mongoose.models.Settings || mongoose.model('Settings', SettingsSchema);
