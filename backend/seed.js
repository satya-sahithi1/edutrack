const bcrypt = require('bcrypt');
const { pool, initDatabase, query } = require('./config/db');

const seed = async () => {
  try {
    await initDatabase();

    // Create classes (1-10)
    for (let i = 1; i <= 10; i++) {
      await query(
        'INSERT INTO classes (class_name) VALUES ($1) ON CONFLICT DO NOTHING',
        [i]
      );
    }

    // Create sections for each class
    const classResult = await query('SELECT id FROM classes ORDER BY class_name');
    for (const cls of classResult.rows) {
      for (const section of ['A', 'B', 'C']) {
        await query(
          'INSERT INTO sections (class_id, section_name) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [cls.id, section]
        );
      }
    }

    // Create subjects
    const subjects = [
      // Class 1-6 subjects
      { name: 'Telugu', range: '1-6' },
      { name: 'Hindi', range: '1-6' },
      { name: 'English', range: '1-6' },
      { name: 'Maths', range: '1-6' },
      { name: 'Science', range: '1-6' },
      { name: 'Social', range: '1-6' },
      // Class 7-10 subjects
      { name: 'Telugu', range: '7-10' },
      { name: 'Hindi', range: '7-10' },
      { name: 'English', range: '7-10' },
      { name: 'Maths', range: '7-10' },
      { name: 'Physical Science', range: '7-10' },
      { name: 'Biology', range: '7-10' },
      { name: 'Social', range: '7-10' },
    ];

    for (const subject of subjects) {
      await query(
        'INSERT INTO subjects (subject_name, class_range) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [subject.name, subject.range]
      );
    }

    // Create default admin (password: admin123)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    await query(
      `INSERT INTO users (name, password, user_type, admin_number)
       VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING`,
      ['Administrator', hashedPassword, 'admin', 'ADMIN001']
    );

    // Create default teacher (password: teacher123)
    const teacherPassword = await bcrypt.hash('teacher123', salt);
    await query(
      `INSERT INTO users (name, password, user_type, teacher_number)
       VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING`,
      ['Teacher', teacherPassword, 'teacher', 'TEA001']
    );

    console.log('Seed data created successfully!');
    console.log('Default Admin: admin_number=ADMIN001, password=admin123');
    console.log('Default Teacher: teacher_number=TEA001, password=teacher123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();