import { redirect } from "next/navigation";

export default function CheckinRedirectPage() {
  redirect("/?checkin=1");
}
