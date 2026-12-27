import type { ComponentProps } from 'react';
import {
  Form as RouterForm,
  Link as RouterLink,
  NavLink as RouterNavLink,
} from 'react-router';

type LinkProps = ComponentProps<typeof RouterLink>;
type NavLinkProps = ComponentProps<typeof RouterNavLink>;
type FormProps = ComponentProps<typeof RouterForm>;

export function Link(props: LinkProps) {
  return <RouterLink {...props} viewTransition />;
}

export function NavLink(props: NavLinkProps) {
  return <RouterNavLink {...props} viewTransition />;
}

export function Form(props: FormProps) {
  return <RouterForm {...props} viewTransition />;
}
