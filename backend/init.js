const bcrypt = require('bcrypt');
const pool = require('./db');

const tables = {
  users: `
    CREATE TABLE users (
      id SERIAL PRIMARY KEY,
      login VARCHAR(50) NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      full_name VARCHAR(100) NOT NULL,
      phone VARCHAR(20) NOT NULL,
      email VARCHAR(100) NOT NULL UNIQUE,
      role VARCHAR(10) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
      created_at TIMESTAMP DEFAULT NOW()
    );
  `,
  courses: `
    CREATE TABLE courses (
      id SERIAL PRIMARY KEY,
      name VARCHAR(200) NOT NULL UNIQUE,
      description TEXT,
      is_active BOOLEAN DEFAULT TRUE
    );
  `,
  applications: `
    CREATE TABLE applications (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_id INTEGER NOT NULL REFERENCES courses(id),
      desired_start_date DATE NOT NULL,
      payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('cash', 'phone')),
      status VARCHAR(30) NOT NULL DEFAULT 'Новая'
        CHECK (status IN ('Новая', 'Идет обучение', 'Обучение завершено')),
      created_at TIMESTAMP DEFAULT NOW()
    );
  `,
  reviews: `
    CREATE TABLE reviews (
      id SERIAL PRIMARY KEY,
      application_id INTEGER NOT NULL UNIQUE REFERENCES applications(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
      text TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `
};

const initialCourses = [
  ['Основы алгоритмизации и программирования', 'Базовые понятия алгоритмов и программирования.'],
  ['Основы веб-дизайна', 'Основы дизайна и верстки сайтов.'],
  ['Основы проектирования баз данных', 'Проектирование ER-диаграмм и схем БД.']
];

const adminData = {
  login: 'Admin',
  password: 'KorokNET',
  fullName: 'Администратор Портала',
  phone: '8(000)000-00-00',
  email: 'admin@korochki.est',
  role: 'admin'
};

async function tableExists(client, tableName) {
  const result = await client.query(`
    SELECT EXISTS (
      SELECT FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = $1
    );
  `, [tableName]);
  return result.rows[0].exists;
}

async function createTables(client) {
  for (const [tableName, createSQL] of Object.entries(tables)) {
    const exists = await tableExists(client, tableName);
    if (!exists) {
      console.log(`Создание таблицы ${tableName}...`);
      await client.query(createSQL);
      console.log(`Таблица ${tableName} создана`);
    } else {
      console.log(`Таблица ${tableName} уже существует`);
    }
  }
}

async function seedData(client) {
  const coursesCount = await client.query('SELECT COUNT(*) FROM courses');
  if (coursesCount.rows[0].count === '0') {
    console.log('Заполнение таблицы courses...');
    for (const [name, description] of initialCourses) {
      await client.query(
        'INSERT INTO courses (name, description) VALUES ($1, $2)',
        [name, description]
      );
    }
    console.log('Курсы добавлены');
  } else {
    console.log('Курсы уже существуют');
  }

  const adminCheck = await client.query('SELECT id FROM users WHERE login = $1', [adminData.login]);
  if (adminCheck.rows.length === 0) {
    console.log('Создание администратора...');
    const hash = await bcrypt.hash(adminData.password, 10);
    await client.query(
      `INSERT INTO users (login, password_hash, full_name, phone, email, role)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [adminData.login, hash, adminData.fullName, adminData.phone, adminData.email, adminData.role]
    );
    console.log('Администратор создан');
  } else {
    console.log('Администратор уже существует');
  }
}

async function init() {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    console.log('Инициализация базы данных...\n');
    
    await createTables(client);
    console.log();
    await seedData(client);
    
    await client.query('COMMIT');
    console.log('\nБаза данных успешно инициализирована!');
    
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('\nОшибка инициализации БД:', err.message);
    throw err;
  } finally {
    client.release();
  }
}

init()
  .then(() => {
    console.log('\nИнициализация завершена. Можно запускать сервер.');
    process.exit(0);
  })
  .catch(err => {
    console.error('\nКритическая ошибка:', err);
    process.exit(1);
  });

