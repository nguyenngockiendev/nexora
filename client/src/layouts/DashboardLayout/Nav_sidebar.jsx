import {
  BookOpen,
  Users,
  Video,
  CreditCard,
  LayoutDashboard,
  HelpCircle,
  PlusCircle,
  FileQuestion,
  BrainCircuit,
  ShoppingBag,
  Tag,
  Target,
  BookMarked,
} from "lucide-react";

const Nav_Sidebar = [
  {
    title: "Overview",
    items: [
      {
        name: "Dashboard",
        path: "dashboard",
        icon: LayoutDashboard,
        roles: ["admin", "instructor"],
      },
      {
        name: "Học tập",
        path: "student/learning",
        icon: BookOpen,
        roles: ["student"],
      },
      {
        name: "Tiến độ của tôi",
        path: "student/progress",
        icon: BookMarked,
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
        icon: BookOpen,
        roles: ["instructor", "admin"],
      },
      {
        name: "Khóa học đã mua",
        path: "student",
        icon: PlusCircle,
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
        icon: BrainCircuit,
        roles: ["instructor", "admin"],
      },

      {
        name: "Lớp của tôi",
        icon: Video,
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
           {
            name: "Tạo bài kiểm tra",
            path: "create_quizz/class",
          },

        ],
      },
      {
        name: "Kho đề ôn luyện",
        path: "student/exam-bank",
        icon: Target,
        roles: ["student", "instructor", "admin"],
      },

      {
        name: "Tạo khóa học",
        path: "course/create",
        icon: PlusCircle,
        roles: ["instructor", "admin"],
      },
      {
        name: "Tạo bài kiểm tra",
        path: "create_quizz/lession",
        icon: FileQuestion,
        roles: ["instructor", "admin"],
      },
      {
        name: "Bài kiểm tra",
        path: "student/quizzes",
        icon: BrainCircuit,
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
        icon: Users,
        roles: ["student"],
      },
      {
        name: "Quản lý thông báo",
        path: "admin/teacher-requests",
        icon: Users,
        roles: ["admin"],
      },
      {
        name: "Quản lý bài học",
        path: "admin/courses/quality-control",
        icon: PlusCircle,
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
        icon: CreditCard,
        roles: ["student", "instructor", "admin"],
      },
      {
        name: "Quản lý giao dịch",
        path: "admin/payments",
        icon: CreditCard,
        roles: ["admin"],
      },
      {
        name: "Giỏ Hàng",
        path: "cart",
        icon: ShoppingBag,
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
