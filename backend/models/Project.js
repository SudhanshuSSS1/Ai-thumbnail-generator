const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    data: { type: Object, required: true }, // JSON representation of the canvas
    thumbnailUrl: { type: String }, // URL to generated image
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Project', ProjectSchema);
