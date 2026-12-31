export type NavItem<Extra = {}> = {
  key: string;
  label: string;
  disabled?: boolean;
} & Extra;
