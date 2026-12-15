// Icons an operational map can name in its data (`icon: "Wallet"`). A fixed set keeps the bundle
// small; an unknown name falls back to a neutral icon.

import {
  Banknote, BarChart3, BookOpen, Briefcase, Building2, Calculator, CalendarClock, ChartPie, ClipboardCheck,
  Coins, CreditCard, Database, FileCheck2, FileText, Gauge, GraduationCap, Handshake, HeartHandshake, Landmark,
  Layers, LineChart, Lock, Megaphone, MonitorCog, Network, Package, PiggyBank, Receipt, Rocket, Scale, Search,
  Server, ShieldCheck, ShoppingCart, Sparkles, Target, TrendingUp, Truck, UserPlus, Users, Wallet, Workflow,
  Wrench,
} from 'lucide-svelte';
import type { OpsIconName } from '@mosaicflow/vault-core';

// Typed by the shared name list, so a name added there without a component fails the type check.
const ICONS: Record<OpsIconName, typeof Workflow> = {
  Banknote, BarChart3, BookOpen, Briefcase, Building2, Calculator, CalendarClock, ChartPie, ClipboardCheck,
  Coins, CreditCard, Database, FileCheck2, FileText, Gauge, GraduationCap, Handshake, HeartHandshake, Landmark,
  Layers, LineChart, Lock, Megaphone, MonitorCog, Network, Package, PiggyBank, Receipt, Rocket, Scale, Search,
  Server, ShieldCheck, ShoppingCart, Sparkles, Target, TrendingUp, Truck, UserPlus, Users, Wallet, Workflow,
  Wrench,
};

export function opsIcon(name: string) {
  return ICONS[name as OpsIconName] ?? Workflow;
}
