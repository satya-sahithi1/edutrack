const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { query } = require('../config/db');

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

// Login handler
const login = async (req, res) => {
  try {
    const { credential, password, userType } = req.body;

    if (!credential || !password || !userType) {
      return res.status(400).json({ error: 'Please provide credential, password and user type' });
    }

    // Determine which column to query based on userType
    let user;
    let userColumn;

    switch (userType) {
      case 'student':
        userColumn = 'admission_number';
        break;
      case 'teacher':
        userColumn = 'teacher_number';
        break;
      case 'admin':
        userColumn = 'admin_number';
        break;
      case 'parent':
        userColumn = 'admission_number'; // Parent uses child's admission number
        break;
      default:
        return res.status(400).json({ error: 'Invalid user type' });
    }

    // Find user by credential
    const result = await query(
      `SELECT u.*, sp.roll_number, sp.class_id, sp.section, sp.parent_id
       FROM users u
       LEFT JOIN student_profiles sp ON u.id = sp.user_id
       WHERE u.${userColumn} = $1 AND u.user_type = $2`,
      [credential, userType]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];

    // For parent login, verify the parent is linked to this student
    if (userType === 'parent') {
      if (!user.parent_id || user.parent_id !== user.id) {
        // Parent login needs special handling - query parent table
        const parentResult = await query(
          `SELECT u.*, sp.roll_number, sp.class_id, sp.section
           FROM users u
           JOIN student_profiles sp ON sp.parent_id = u.id
           WHERE sp.admission_number = $1`,
          [credential]
        );
        if (parentResult.rows.length === 0) {
          return res.status(401).json({ error: 'Invalid credentials' });
        }
      }
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(user.id);

    // Return user data (exclude password)
    const userData = {
      id: user.id,
      userType: user.user_type,
      name: user.name,
      credential: credential,
      rollNumber: user.roll_number,
      classId: user.class_id,
      section: user.section,
    };

    res.json({
      message: 'Login successful',
      token,
      user: userData
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Register (for admin to create users)
const register = async (req, res) => {
  try {
    const { name, password, userType, credential, classId, section, rollNumber, assignedClasses } = req.body;

    if (!name || !password || !userType || !credential) {
      return res.status(400).json({ error: 'Please provide all required fields' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let userColumn;
    let userId;

    // Determine which column to use
    switch (userType) {
      case 'student':
        userColumn = 'admission_number';
        break;
      case 'teacher':
        userColumn = 'teacher_number';
        break;
      case 'admin':
        userColumn = 'admin_number';
        break;
      default:
        return res.status(400).json({ error: 'Invalid user type' });
    }

    // Insert user
    const result = await query(
      `INSERT INTO users (name, password, user_type, ${userColumn})
       VALUES ($1, $2, $3, $4) RETURNING id, name, user_type, ${userColumn}`,
      [name, hashedPassword, userType, credential]
    );

    userId = result.rows[0].id;

    // Create profile based on user type
    if (userType === 'student') {
      await query(
        `INSERT INTO student_profiles (user_id, roll_number, class_id, section)
         VALUES ($1, $2, $3, $4)`,
        [userId, rollNumber, classId, section]
      );
    } else if (userType === 'teacher') {
      await query(
        `INSERT INTO teacher_profiles (user_id, assigned_classes)
         VALUES ($1, $2)`,
        [userId, assignedClasses || []]
      );
    }

    res.status(201).json({
      message: 'User created successfully',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Register error:', error);
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Credential already exists' });
    }
    res.status(500).json({ error: 'Server error' });
  }
};

// Get current user
const getMe = async (req, res) => {
  try {
    const result = await query(
      `SELECT u.id, u.user_type, u.name, u.admission_number, u.teacher_number, u.admin_number,
              sp.roll_number, sp.class_id, sp.section, tp.assigned_classes
       FROM users u
       LEFT JOIN student_profiles sp ON u.id = sp.user_id
       LEFT JOIN teacher_profiles tp ON u.id = tp.user_id
       WHERE u.id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    res.json({
      id: user.id,
      userType: user.user_type,
      name: user.name,
      admissionNumber: user.admission_number,
      teacherNumber: user.teacher_number,
      adminNumber: user.admin_number,
      rollNumber: user.roll_number,
      classId: user.class_id,
      section: user.section,
      assignedClasses: user.assigned_classes
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Change password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Please provide current and new password' });
    }

    // Get current password
    const result = await query(
      'SELECT password FROM users WHERE id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, result.rows[0].password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password
    await query(
      'UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [hashedPassword, req.user.id]
    );

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  login,
  register,
  getMe,
  changePassword
};