import { redirect } from "next/navigation";

export function GET() {
  // Keep the browser's public origin instead of Next's internal bind address.
  redirect("/vi");
}
