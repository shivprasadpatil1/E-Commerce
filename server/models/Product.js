const mongoose = require('mongoose');


const productSchema = new mongoose.Schema({
name: { type: String, required: true },
description: { type: String, required: true },
price: { type: Number, required: true },
oldPrice: { type: Number },
image: { type: String, required: true },
images: [{ type: String }],
category: { type: String, required: true, enum: ['men','women','kids','electronics','home'] },
subcategory: String,
brand: String,
stock: { type: Number, default: 0 },
featured: { type: Boolean, default: false },
active: { type: Boolean, default: true },
tags: [String],
ratings: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, rating: { type: Number, min:1, max:5 }, comment: String }],
averageRating: { type: Number, default: 0 }
}, { timestamps: true });


productSchema.pre('save', function(next) {
if (this.ratings && this.ratings.length > 0) {
this.averageRating = this.ratings.reduce((acc, r) => acc + r.rating, 0) / this.ratings.length;
}
next();
});


module.exports = mongoose.model('Product', productSchema);