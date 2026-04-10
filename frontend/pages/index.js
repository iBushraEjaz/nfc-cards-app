import { useEffect } from "react";
import { useRouter } from "next/router";
import { isLoggedIn, getRole } from "../utils/auth";

export default function Index() {
  const router = useRouter();
  useEffect(() => {
    if (!isLoggedIn()) { router.replace("/login"); return; }
    router.replace(getRole() === "admin" ? "/admin" : "/employee");
  }, [router]);
  return null;
}
