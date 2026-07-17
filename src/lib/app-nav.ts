import { isNativeApp } from "@/lib/capacitor";

type RouterLike = { push: (href: string) => void };

export function navigateApp(href: string, router?: RouterLike): void {
  if (isNativeApp()) {
    window.location.assign(href);
    return;
  }
  if (router) {
    router.push(href);
    return;
  }
  window.location.assign(href);
}
