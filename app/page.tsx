import { redirect } from "next/navigation";
import { demoMenu } from "@/data/demo-menu";

// The home page goes straight to the diner menu. The owner app is at /admin.
export default function Home() {
  redirect(`/r/${demoMenu.restaurant.slug}`);
}
