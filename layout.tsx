
import { MainLayout } from "@/components/main-layout";
import { AuthGuard } from "@/hooks/use-auth";
import { ChatbotWidget } from "@/components/chatbot/chatbot-widget";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <MainLayout>
        {children}
        <ChatbotWidget />
      </MainLayout>
    </AuthGuard>
  );
}
