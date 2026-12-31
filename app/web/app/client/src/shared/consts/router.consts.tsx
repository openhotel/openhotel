import React, { lazy, Suspense } from "react";
import { Navigate, RouteObject } from "react-router";

import { CoreLayoutComponent } from "shared/components/layouts/core-layout.component.tsx";
import { MainLayoutComponent } from "shared/components/layouts/main-layout.component.tsx";

const SetupComponent = lazy(() =>
  import("modules/setup/components/setup.component.tsx").then((m) => ({
    default: m.SetupComponent,
  })),
);
const HomeComponent = lazy(() =>
  import("modules/home/home.component.tsx").then((m) => ({
    default: m.HomeComponent,
  })),
);
const AccountComponent = lazy(() =>
  import("modules/account/account.component.tsx").then((m) => ({
    default: m.AccountComponent,
  })),
);

export const withSuspense = (element: React.ReactNode) => (
  <Suspense fallback={null}>{element}</Suspense>
);

export const ROUTER_LIST: RouteObject[] = [
  {
    element: <CoreLayoutComponent />,
    children: [
      {
        path: "/",
        element: withSuspense(<HomeComponent />),
      },
      {
        path: "setup/*",
        element: withSuspense(<SetupComponent />),
      },
      {
        element: <MainLayoutComponent />,
        children: [
          {
            path: "account/*",
            element: withSuspense(<AccountComponent />),
          },
        ],
      },
      {
        path: "*",
        element: <Navigate to="/" />,
      },
    ],
  },
];
