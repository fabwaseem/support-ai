import { redirect } from "next/navigation";
import type { Route } from "next";

export default function NewWidgetRedirect() {
  redirect("/dashboard/widgets?create=1" as Route);
}
