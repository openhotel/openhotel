import React, { useCallback, useEffect } from "react";
import { MainCardComponent } from "shared/components/main-card.component.tsx";
import { Link, useNavigate } from "react-router";
import { ButtonComponent } from "shared/components/forms/button.component.tsx";

export const HomeComponent: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // navigate(SETUP_PATH);
  }, []);

  const onClickNavBarItem = useCallback(() => {}, []);

  return (
    <div>
      <MainCardComponent></MainCardComponent>
      <Link to="/account">
        <ButtonComponent>Account</ButtonComponent>
      </Link>
    </div>
  );
};
