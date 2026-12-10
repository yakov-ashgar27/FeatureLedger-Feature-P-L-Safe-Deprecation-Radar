import type { AnchorHTMLAttributes, ReactNode } from "react";
import { navigate } from "./router";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: string; scroll?: boolean; prefetch?: boolean; children?: ReactNode };
export default function Link({ href, scroll: _s, prefetch: _p, onClick, ...rest }: Props) {
  return (
    <a {...rest} href={"#" + href} onClick={(e) => {
      onClick?.(e);
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      navigate(href);
    }} />
  );
}
