"use client";

import Link from "next/link";
import { useEffect, useState, type ComponentProps } from "react";
import { isNativeApp } from "@/lib/capacitor";
import { hardNavigate } from "@/lib/auth-session";

type AppLinkProps = ComponentProps<typeof Link>;

function hrefToString(href: AppLinkProps["href"]): string {
  if (typeof href === "string") return href;
  if ("pathname" in href && href.pathname) {
    const query = href.search ?? "";
    const hash = href.hash ?? "";
    return `${href.pathname}${query}${hash}`;
  }
  return "/";
}

export function AppLink({ href, children, onClick, className, ...rest }: AppLinkProps) {
  const [native, setNative] = useState(false);

  useEffect(() => {
    setNative(isNativeApp());
  }, []);

  if (native) {
    const url = hrefToString(href);

    return (
      <a
        href={url}
        data-hard-nav
        data-href={url}
        className={className}
        onClick={(event) => {
          event.preventDefault();
          onClick?.(event);
          hardNavigate(url);
        }}
        {...(rest as Omit<ComponentProps<"a">, "href">)}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={className} onClick={onClick} {...rest}>
      {children}
    </Link>
  );
}
