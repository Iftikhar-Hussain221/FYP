const Destination = require('../../models/Destination');

// @desc    Get all destinations
// @route   GET /api/admin/destinations
// @access  Private/Admin
exports.getAllDestinations = async (req, res) => {
    try {
        const destinations = await Destination.find().sort({ name: 1 });
        res.status(200).json({
            success: true,
            count: destinations.length,
            data: destinations
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
};

// @desc    Create new destination
// @route   POST /api/admin/destinations
// @access  Private/Admin
exports.createDestination = async (req, res) => {
    try {
        const { name, description, image, isActive, isPopular } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({ success: false, message: 'Destination name is required' });
        }

        // Case-insensitive duplicate check (escape special regex chars)
        const escapedName = name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const existing = await Destination.findOne({ name: { $regex: new RegExp(`^${escapedName}$`, 'i') } });
        if (existing) {
            return res.status(400).json({
                success: false,
                message: `Destination "${name.trim()}" already exists`
            });
        }

        const destination = await Destination.create({ name: name.trim(), description, image, isActive, isPopular });
        res.status(201).json({
            success: true,
            data: destination
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update destination
// @route   PUT /api/admin/destinations/:id
// @access  Private/Admin
exports.updateDestination = async (req, res) => {
    try {
        let destination = await Destination.findById(req.params.id);
        if (!destination) {
            return res.status(404).json({
                success: false,
                message: 'Destination not found'
            });
        }

        destination = await Destination.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({
            success: true,
            data: destination
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
};

// @desc    Delete destination
// @route   DELETE /api/admin/destinations/:id
// @access  Private/Admin
exports.deleteDestination = async (req, res) => {
    try {
        const destination = await Destination.findById(req.params.id);
        if (!destination) {
            return res.status(404).json({
                success: false,
                message: 'Destination not found'
            });
        }

        await destination.deleteOne();

        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
};
