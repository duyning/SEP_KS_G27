# Chạy NestHub trên Windows

Cài Git, JDK 17 trở lên, Node.js 22.13 trở lên trong dòng 22 hoặc Node.js 24.3 trở lên trong dòng 24, và MySQL. Chạy MySQL ở cổng 3306 rồi tạo database `hlrcs` trên máy của bạn.

## Tải và chạy hệ thống

Tải nhánh `main` từ [repository của nhóm](https://github.com/duyning/SEP_KS_G27/tree/main). Nếu repo yêu cầu quyền truy cập, chấp nhận lời mời GitHub trước khi clone. [Hướng dẫn mời thành viên](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/repository-access-and-collaboration/inviting-collaborators-to-a-personal-repository)

```powershell
git clone --branch main https://github.com/duyning/SEP_KS_G27.git
cd SEP_KS_G27
```

Trong repo vừa tải, đặt thông tin kết nối MySQL và JWT secret trong `config/mysql-local.properties` theo [README của dự án](../README.md#dung-mysql). Sau đó chạy:

```powershell
npm.cmd ci --prefix frontend
npm.cmd ci --prefix mobile
cd mobile
npx.cmd expo login
npx.cmd expo whoami
npm.cmd run dev
```

Launcher khởi động Vite ở cổng 5173, API web ở 18080, API mobile ở 8081 và Expo Metro ở 8082. Mở [NestHub Web](http://localhost:5173) trên máy tính. Lần đầu Maven cần tải các thư viện.

## Mở app trên iPhone

1. Kết nối iPhone vào cùng Wi-Fi với máy tính đang chạy dự án.
2. Trong Expo Go, đăng nhập bằng chính tài khoản hiện ở lệnh `npx.cmd expo whoami` trên máy tính đó.
3. Dùng Camera iPhone quét QR từ terminal của máy bạn đang chạy dự án. Giữ terminal mở trong khi thử app.

Mỗi thành viên có thể chạy Metro trên máy tính của mình bằng tài khoản Expo riêng. Nếu Expo Go báo hai tài khoản không khớp, kiểm tra lại `whoami` và quét QR từ đúng máy. [Hướng dẫn khắc phục của Expo](https://docs.expo.dev/troubleshooting/expo-go-sign-in-required/)

Nếu mở được app nhưng màn hình không tải dữ liệu, thử mở `http://<IP-Wi-Fi-máy-tính>:8081/api/properties/search?page=0&size=1` trong Safari trên iPhone. Dùng địa chỉ mà launcher in sau dòng `Phone API`. Nếu Safari không kết nối được, kiểm tra Wi-Fi và quyền truy cập cổng 8081 trên mạng riêng.

Để thử Google Sign-In native hoặc chia sẻ bản cài cho người chỉ có iPhone, xem [cấu hình Google Sign-In](GOOGLE_AUTH.md) và [chia sẻ bản cài iOS nội bộ](https://docs.expo.dev/build/internal-distribution/).

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
