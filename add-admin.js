import { sequelize, User } from './models/index.js';

const addAdmin = async () => {
  try {
    // Kết nối database
    await sequelize.authenticate();
    console.log('✅ Đã kết nối tới TiDB Cloud!');

    // Lấy thông tin từ command line argument (nếu có), nếu không dùng mặc định
    const emailArg = process.argv[2] || 'admin2@vietnamdecoded.com';
    const passArg = process.argv[3] || 'admin123';
    const userArg = process.argv[4] || 'admin_moi';

    // Tạo tài khoản admin mới
    const admin = await User.create({
      username: userArg,
      email: emailArg,
      password: passArg, // Mật khẩu sẽ tự động được mã hoá (hash) bởi model User
      role: 'admin',
      bio: 'Admin thêm bằng lệnh'
    });

    console.log('✅ Đã tạo tài khoản Admin thành công!');
    console.log(`- Email: ${admin.email}`);
    console.log(`- Mật khẩu: ${passArg}`);
    
    process.exit(0);
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      console.log('⚠️ Email hoặc username này đã tồn tại trong Database rồi!');
    } else {
      console.error('❌ Lỗi khi tạo tài khoản:', error);
    }
    process.exit(1);
  }
};

addAdmin();
