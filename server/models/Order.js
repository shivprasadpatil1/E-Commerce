const mongoose = require('mongoose');


const orderSchema = new mongoose.Schema({
user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
orderItems: [{
product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
name: String,
qty: Number,
price: Number,
image: String
}],
shippingAddress: {
street: String, city: String, state: String, postalCode: String, country: String
},
paymentMethod: String,
itemsPrice: Number,
taxPrice: Number,
shippingPrice: Number,
totalPrice: Number,
isPaid: { type: Boolean, default: false },
paidAt: Date,
isDelivered: { type: Boolean, default: false },
deliveredAt: Date
}, { timestamps: true });


module.exports = mongoose.model('Order', orderSchema);