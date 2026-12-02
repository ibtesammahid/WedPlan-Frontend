import {
  Building2,
  Calendar,
  Camera,
  Circle,
  Crown,
  Flower2,
  Home,
  Plus,
  Receipt,
  Shirt,
  Sparkles,
  User,
  Users,
  Utensils,
} from "lucide-react";

const icons = {
  home: Home,
  sparkles: Sparkles,
  plus: Plus,
  calendar: Calendar,
  crown: Crown,
  user: User,
  users: Users,
  receipt: Receipt,
  camera: Camera,
  building: Building2,
  flower: Flower2,
  utensils: Utensils,
  shirt: Shirt,
};

export default function Icon({ name, ...props }) {
  const Component = icons[name] ?? Circle;
  return <Component {...props} />;
}
