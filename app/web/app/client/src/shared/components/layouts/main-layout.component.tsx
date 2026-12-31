import React, { useCallback, useMemo } from "react";
import { MainCardComponent } from "../main-card.component.tsx";
import { NavBarComponent } from "../nav-bar.component.tsx";
import { NavItem } from "shared/types/navigation.types.ts";
import { useLocation, useNavigate } from "react-router";

type NavItemPathname = {
  pathname: string;
};

export const MainLayoutComponent: React.FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const onClickNavBarItem = useCallback(
    (item: NavItem<NavItemPathname>) => navigate(item.key),
    [navigate],
  );

  const cleanPathname = useMemo(() => pathname.split("/")[1], [pathname]);

  return (
    <MainCardComponent>
      <NavBarComponent<NavItemPathname>
        items={[
          {
            key: "home",
            pathname: "/",
            label: "Home",
          },
          {
            key: "account",
            pathname: "/account",
            label: "Account",
          },
        ]}
        selectedItem={cleanPathname}
        onClickItem={onClickNavBarItem}
      />
    </MainCardComponent>
  );
};
