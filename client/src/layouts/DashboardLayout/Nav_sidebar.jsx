import {
  BookOpen,
  Users,
  Video,
  LayoutDashboard,
  HelpCircle,
  Tag,
  Target,
  LibraryBig,
  BookOpenCheck,
  BookPlus,
  ListVideo,
  ShieldCheck,
  BellRing,
  ReceiptText,
  WalletCards,
  MonitorPlay,
  ChartNoAxesCombined,
  ClipboardList,
  UserRoundPlus,
  Presentation,
  ShoppingCart,
} from "lucide-react";

const Nav_Sidebar = [
  {
    title: "Trang chủ",
    items: [
      {
        name: "Trang tổng quan",
        path: "dashboard",
        icon: LayoutDashboard,
        roles: ["admin", "instructor"],
      },
      {
        name: "Học tập",
        path: "student/learning",
        icon: MonitorPlay,
        roles: ["student"],
      },
      {
        name: "Tiến độ của tôi",
        path: "student/progress",
        icon: ChartNoAxesCombined,
        roles: ["student"],
      },
    ],
  },
  {
    title: "Khóa học",
    items: [
      {
        name: "Khóa học",
        path: "courses-all",
        icon: BookOpen,
        roles: ["student", "admin", "instructor"],
      },
      {
        name: "Quản lý khóa học",
        path: "courses",
        icon: LibraryBig,
        roles: ["instructor", "admin"],
      },
      {
        name: "Khóa học đã mua",
        path: "student",
        icon: BookOpenCheck,
        roles: ["student", "instructor", "admin"],
      },
    ],
  },
  {
    title: "Quản lý",
    items: [
      {
        name: "Quản lý bài học",
        path: "instructor/lessons",
        icon: ListVideo,
        roles: ["instructor", "admin"],
      },

      {
        name: "Lớp của tôi",
        icon: Presentation,
        roles: ["instructor"],
        children: [
          {
            name: "Danh sách lớp học",
            icon: Video,
            path: "my/class",
          },
          {
            name: "Tạo lớp học",
            path: "my/class/create",
          },
          {
            name: "Kiểm tra & chấm bài",
            path: "instructor/assessments",
          },
        ],
      },
      {
        name: "Kho đề ôn luyện",
        path: "student/exam-bank",
        icon: Target,
        roles: ["admin"],
      },

      {
        name: "Tạo khóa học",
        path: "course/create",
        icon: BookPlus,
        roles: ["instructor", "admin"],
      },
      {
        name: "Bài kiểm tra",
        path: "student/quizzes",
        icon: ClipboardList,
        roles: ["student"],
      },

      {
        name: "Quản lý người dùng",
        path: "user",
        icon: Users,
        roles: ["admin"],
      },
      {
        name: "Đăng kí Giảng Viên",
        path: "user/become-instructor",
        icon: UserRoundPlus,
        roles: ["student"],
      },
      {
        name: "Quản lý thông báo",
        path: "admin/teacher-requests",
        icon: BellRing,
        roles: ["admin"],
      },
      {
        name: "Quản lý bài học",
        path: "admin/courses/quality-control",
        icon: ShieldCheck,
        roles: ["admin"],
      },
      {
        name: "Quản lý Voucher",
        path: "admin/vouchers",
        icon: Tag,
        roles: ["admin", "instructor"],
      },
    ],
  },
  {
    title: "Giao Dịch",
    items: [
      {
        name: "Lịch sử đơn hàng",
        path: "payment_History",
        icon: ReceiptText,
        roles: ["student", "instructor", "admin"],
      },
      {
        name: "Quản lý giao dịch",
        path: "admin/payments",
        icon: WalletCards,
        roles: ["admin"],
      },
      {
        name: "Giỏ Hàng",
        path: "cart",
        icon: ShoppingCart,
        roles: ["student", "instructor", "admin"],
      },
      {
        name: "Hỗ trợ",
        path: "help",
        icon: HelpCircle,
        roles: ["student", "instructor"],
      },
    ],
  },
];

export default Nav_Sidebar;
