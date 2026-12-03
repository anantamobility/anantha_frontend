import type { ReactNode } from "react";
import {
  PageChromeActions,
  useSetPageTitle,
} from "@/features/shared/layouts/pageChrome";

type PageHeaderProps = {
  title: string;
  description?: string;
  actions?: ReactNode;
};

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  useSetPageTitle(title);

  return (
    <>
      <PageChromeActions>{actions}</PageChromeActions>
      {description ? (
        <p className="mb-4 max-w-2xl text-sm text-muted-foreground">
          {description}
        </p>
      ) : null}
    </>
  );
}
