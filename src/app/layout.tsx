import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WordZen.ai — Learn Words. Improve Everyday.",
  description:
    "1-Year AI English learning platform for Class 1 to Class 5 students with Spellings, Text Reading, Conversation, Fill in the Blanks, Story Writing, and Admin, Teacher & Student Portals.",
  icons: {
    icon: "/wordzenai-mark.png",
    apple: "/wordzenai-mark.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans">
        {children}
      </body>
    </html>
  );
}
