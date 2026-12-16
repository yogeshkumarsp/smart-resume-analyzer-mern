
const User = require('../models/User');
const bcrypt = require('bcryptjs');

// Get logged-in user's profile
const getUserProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.status(200).json({
            message: 'Profile retrieved successfully',
            user
        });

    } catch (error) {
        next(error);
    }
};

// Update logged-in user's profile
const updateUserProfile = async (req, res, next) => {
    try {
        const { name, currentPassword, newPassword } = req.body;
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (name && name.trim()) {
            user.name = name.trim();
        }

        if (newPassword) {
            if (!currentPassword) {
                return res.status(400).json({
                    message: 'Current password is required to set a new password'
                });
            }
            const isMatch = await bcrypt.compare(currentPassword, user.password);
            if (!isMatch) {
                return res.status(400).json({
                    message: 'Current password is incorrect'
                });
            }
            if (newPassword.length < 6) {
                return res.status(400).json({
                    message: 'New password must be at least 6 characters long'
                });
            }
            user.password = await bcrypt.hash(newPassword, 10);
        }

        await user.save();

        res.status(200).json({
            message: 'Profile updated successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                createdAt: user.createdAt
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { getUserProfile, updateUserProfile };
