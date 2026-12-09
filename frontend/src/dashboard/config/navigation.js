    import {
  LayoutDashboard,
  MessageSquareText,
  UsersRound,
  UserCog,
  FileText,
  Megaphone,
  Droplets,
  ChartNoAxesCombined,
  UserRound,
  Settings,
  ClipboardList,
} from "lucide-react";

const navigation = [
  {
    title: "General",
    items: [
      {
        label: "Overview",
        path: "/dashboard",
        icon: LayoutDashboard,
        roles: ["admin", "official"],
      },
    ],
  },

  {
    title: "Management",
    items: [
      {
        label: "Grievances",
        path: "/dashboard/grievances",
        icon: MessageSquareText,
        roles: ["admin"],
      },
      {
        label: "Assigned Grievances",
        path: "/dashboard/assigned-grievances",
        icon: ClipboardList,
        roles: ["official"],
      },
      {
        label: "Residents",
        path: "/dashboard/residents",
        icon: UsersRound,
        roles: ["admin"],
      },
      {
        label: "Officials",
        path: "/dashboard/officials",
        icon: UserCog,
        roles: ["admin"],
      },
    ],
  },

  {
    title: "Public Services",
    items: [
      {
        label: "Government Schemes",
        path: "/dashboard/schemes",
        icon: FileText,
        roles: ["admin"],
      },
      {
        label: "Notices",
        path: "/dashboard/notices",
        icon: Megaphone,
        roles: ["admin"],
      },
      {
        label: "Utilities",
        path: "/dashboard/utilities",
        icon: Droplets,
        roles: ["admin"],
      },
    ],
  },

  {
    title: "Analytics",
    items: [
      {
        label: "Reports & Analytics",
        path: "/dashboard/analytics",
        icon: ChartNoAxesCombined,
        roles: ["admin"],
      },
      {
        label: "My Performance",
        path: "/dashboard/performance",
        icon: ChartNoAxesCombined,
        roles: ["official"],
      },
    ],
  },

  {
    title: "Account",
    items: [
      {
        label: "My Profile",
        path: "/profile",
        icon: UserRound,
        roles: ["admin", "official"],
      },
      {
        label: "Change Password",
        path: "/profile/change-password",
        icon: Settings,
        roles: ["admin", "official"],
      },
    ],
  },
];

export default navigation;