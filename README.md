<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/ledio-dark.svg">
    <img alt="Ledio" src=".github/assets/ledio.svg" height="64">
  </picture>
</p>

<h1 align="center">cms-api</h1>

<p align="center">Máy chủ của Ledio: quản lý nội dung, chọn lịch phát cho từng màn hình và nhận dữ liệu từ trình phát.</p>

<p align="center">
  <a href="https://github.com/HoangHoan04/cms-api/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/HoangHoan04/cms-api/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <a href="LICENSE"><img alt="Giấy phép AGPL-3.0" src="https://img.shields.io/badge/gi%E1%BA%A5y_ph%C3%A9p-AGPL--3.0-2447D6"></a>
  <img alt="NestJS 11" src="https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white">
  <img alt="Node.js 22" src="https://img.shields.io/badge/Node.js-22-5FA04E?logo=nodedotjs&logoColor=white">
</p>

Ledio là phần mềm quản lý nội dung cho TV, máy chiếu và màn hình ở nhiều chi nhánh. Repo này là phần máy chủ. Muốn dựng cả hệ thống để dùng thật, xem [hướng dẫn tự triển khai](https://github.com/HoangHoan04/cms#tự-triển-khai).

| Repo | Vai trò | Công nghệ |
| --- | --- | --- |
| [cms-api](https://github.com/HoangHoan04/cms-api) | Máy chủ REST và Socket.IO | NestJS 11, PostgreSQL, Redis |
| [cms-admin](https://github.com/HoangHoan04/cms-admin) | Trang quản trị trên trình duyệt | React 19, Vite, Tailwind CSS 4 |
| [cms-player](https://github.com/HoangHoan04/cms-player) | Trình phát, chạy trong trình duyệt hoặc trong vỏ ứng dụng | React 19, Vite |
| [cms](https://github.com/HoangHoan04/cms) | Vỏ ứng dụng cho Windows, Linux, Android và hướng dẫn chung | Electron, Kotlin |

## Chạy trên máy

Cần Node.js 22.13 trở lên trong nhánh 22, Yarn 1, Docker và một tài khoản [Cloudinary](https://cloudinary.com/).

```bash
git clone https://github.com/HoangHoan04/cms-api.git
cd cms-api
yarn install

docker run -d --name ledio-postgres -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=cms-dev -p 127.0.0.1:5432:5432 postgres:17
docker run -d --name ledio-redis -p 127.0.0.1:6379:6379 redis:7

cp .env.example .env
```

Trong `.env`, điền `TYPEORM_PASSWORD="postgres"`, `SYSADMIN_PASSWORD` và ba biến `CLOUDINARY_*`. Sau đó:

```bash
yarn migration:run
yarn start:dev
```

Máy chủ chạy ở http://localhost:4300, tài liệu API ở http://localhost:4300/swagger. Đăng nhập tài khoản `admin` bằng giá trị `SYSADMIN_PASSWORD`, rồi làm theo [các bước thiết lập lần đầu](https://github.com/HoangHoan04/cms#5-thiết-lập-lần-đầu). Cơ sở dữ liệu ở đây tên `cms-dev`, không phải `ledio`.

## Cấu hình

Mọi biến nằm trong [`.env.example`](.env.example). Các biến cần chú ý:

| Biến | Bắt buộc | Ý nghĩa |
| --- | --- | --- |
| `NODE_ENV` | Có | Khác `development` thì tự chạy migration lúc khởi động |
| `PORT` | Có | Cổng của máy chủ, mặc định trong tệp mẫu là 4300 |
| `DATABASE_URL`, `TYPEORM_*` | Có | Kết nối PostgreSQL, điền cả hai nhóm cho khớp nhau |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD` | Có | Kết nối Redis, mật khẩu để trống nếu Redis không đặt |
| `CLOUDINARY_*` | Có | Kho lưu tệp. Thiếu thì máy chủ không khởi động |
| `JWT_SECRET`, `JWT_REFRESH_TOKEN_SECRET` | Có | Ký phiên đăng nhập trang quản trị |
| `JWT_DEVICE_SECRET` | Nên có | Ký phiên của thiết bị. Để trống thì suy ra từ `JWT_SECRET` |
| `KEY_SECRET` | Có | Ký phiên quản lý đăng nhập và khóa gọi `/api/scale` |
| `SYSADMIN_PASSWORD` | Có | Mật khẩu mở được mọi tài khoản |
| `PAIRING_CODE_TTL_SEC` | Không | Thời hạn mã ghép nối, mặc định 300 giây |
| `DEVICE_HEARTBEAT_TTL_SEC` | Không | Quá thời gian này không có nhịp thì coi là ngoại tuyến, mặc định 120 giây |
| `APP_RELEASE_DIR` | Không | Nơi lưu bộ cài trình phát, mặc định `storage/app-releases` |

> [!CAUTION]
> Để trống `SYSADMIN_PASSWORD` thì máy chủ dùng giá trị mặc định nằm công khai trong mã nguồn, và giá trị đó đăng nhập được mọi tài khoản. Không bao giờ để trống, kể cả khi chạy thử trên máy có địa chỉ công khai.

## Lệnh hay dùng

| Lệnh | Việc làm |
| --- | --- |
| `yarn start:dev` | Chạy và tự nạp lại khi sửa mã |
| `yarn build` rồi `yarn start:prod` | Build và chạy bản đã build |
| `yarn migration:run` | Chạy migration còn thiếu |
| `yarn migration:revert` | Lùi một migration |
| `yarn lint`, `yarn typecheck`, `yarn test` | Kiểm tra trước khi đẩy |

## Cấu trúc

```text
src/
├── modules/      Từng nghiệp vụ: device, media, playlist, layout, emergency-broadcast...
├── entities/     Bảng trong cơ sở dữ liệu
├── migrations/   Lịch sử thay đổi cơ sở dữ liệu
├── common/       Hằng số, enum, guard, hàm dùng chung
├── system/       Interceptor, middleware, pipe
└── scripts/      Tải video YouTube bằng yt-dlp
```

API cho trang quản trị bắt đầu bằng `/api/admin`, API cho trình phát bắt đầu bằng `/api/player`.

Nếu máy có `ffmpeg`, máy chủ tự chuyển mã video tải lên. Muốn nhập video từ YouTube thì chạy `pip install -r src/scripts/requirements.txt`.

## Đóng góp

1. Tạo nhánh từ `main`, sửa và mở pull request.
2. Viết commit và tiêu đề pull request theo [Conventional Commits](https://www.conventionalcommits.org/): loại bằng tiếng Anh, mô tả bằng tiếng Việt, tối đa 72 ký tự. Ví dụ: `fix(player): giữ âm lượng sau khi khởi động lại`.
3. Chạy các lệnh kiểm tra ở trên trước khi đẩy lên. CI chạy lại đúng các lệnh đó.

## Giấy phép

Bản quyền © 2026 HoangHoan. Ledio phát hành theo [GNU Affero General Public License phiên bản 3](LICENSE) (AGPL-3.0).

- Bạn được xem, tự triển khai, sửa và phân phối lại mã nguồn.
- Khi phân phối Ledio, hoặc cho người khác dùng bản bạn đã sửa qua mạng, bạn phải cung cấp mã nguồn của bản đó cho họ theo cùng giấy phép.
- Phần mềm được cung cấp nguyên trạng, không kèm bảo hành.

Đây chỉ là tóm tắt, nội dung có hiệu lực là tệp [LICENSE](LICENSE).
