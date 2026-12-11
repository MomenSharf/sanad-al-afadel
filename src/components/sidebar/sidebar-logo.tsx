import React from "react";

import Logo from "../shared/logo";
import { SidebarMenuButton, useSidebar } from "../ui/sidebar";

export default function SidebarLogo() {
  const { open } = useSidebar();
  return (
    <SidebarMenuButton
      size="lg"
      className="cursor-default hover:bg-transparent active:bg-transparent"
    >
      <Logo iconClassName={!open ? "text-sm size-8" : undefined} />
    </SidebarMenuButton>
  );
}
