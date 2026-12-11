import Link from "next/link";
import { APP_INITIAL, APP_NAME } from "@/lib/config";

export function Brand({ className = "brand", linked = true }: { className?: string; linked?: boolean }) {
  const content = (
    <>
      <span className="brand-mark">{APP_INITIAL}</span>
      <span>{APP_NAME}</span>
    </>
  );
  return linked ? (
    <Link className={className} href="/">{content}</Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
