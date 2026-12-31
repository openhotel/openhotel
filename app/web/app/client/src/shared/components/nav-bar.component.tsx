import React from "react";
import { NavItem } from "shared/types/navigation.types.ts";
import { ButtonComponent } from "shared/components/forms/button.component.tsx";

type Props<Extra = {}> = {
  items?: NavItem<Extra>[];
  selectedItem?: string;
  onClickItem?: (item: NavItem<Extra>) => void;
};

export const NavBarComponent = <Extra = {},>({
  items,
  selectedItem,
  onClickItem,
}: Props<Extra>) => {
  return (
    <>
      {items?.map((item) => (
        <ButtonComponent
          key={item.key}
          accent={item.key === selectedItem}
          disabled={item.disabled}
          onClick={() => onClickItem?.(item)}
        >
          {item.label}
        </ButtonComponent>
      ))}
    </>
  );
};
