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
  type LucideIcon,
  type LucideProps,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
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

interface IconProps extends LucideProps {
  name?: string;
}

export default function Icon({ name, ...props }: IconProps) {
  const Component = name ? icons[name] ?? Circle : Circle;
  return <Component {...props} />;
}
