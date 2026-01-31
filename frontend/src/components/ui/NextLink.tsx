import { forwardRef } from 'react';
import Link, { LinkProps } from 'next/link';

interface NextLinkComposedProps extends Omit<LinkProps, 'href'> {
  href: string;
  className?: string;
}

const NextLinkComposed = forwardRef<HTMLAnchorElement, NextLinkComposedProps>(
  function NextLinkComposed(props, ref) {
    const { href, ...other } = props;
    return <Link ref={ref} href={href} {...other} />;
  }
);

export default NextLinkComposed;
