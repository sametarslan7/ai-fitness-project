const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
    title: { type: String, required: true },
    date: { type: String, required: true }, // "04 ARALIK 2025" gibi
    img: { type: String, required: true },
    content: { type: String, required: true }
});

module.exports = mongoose.model('Blog', blogSchema);