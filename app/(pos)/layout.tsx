import { DemoProviders } from "@/components/layout/demo-providers";

export default function PosLayout({ children }: { children: React.ReactNode }) {
  return <DemoProviders>{children}</DemoProviders>;
}
