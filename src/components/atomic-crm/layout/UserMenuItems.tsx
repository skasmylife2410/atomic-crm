import { Bot, Contact, FileText, Import, User, Users } from "lucide-react";
import { useTranslate, useUserMenu } from "ra-core";
import { Link } from "react-router";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

import { ChangelogPage } from "../misc/ChangelogPage";
import { ImportPage } from "../misc/ImportPage";

const useMenu = (name: string) => {
  const userMenuContext = useUserMenu();
  if (!userMenuContext) {
    throw new Error(`<${name}> must be used inside <UserMenu>`);
  }
  return userMenuContext;
};

export const UsersMenu = () => {
  const translate = useTranslate();
  const { onClose } = useMenu("UsersMenu");
  return (
    <DropdownMenuItem
      onClick={onClose}
      render={<Link to="/sales" className="flex items-center gap-2" />}
    >
      <Users />
      {translate("resources.sales.name", { smart_count: 2 })}
    </DropdownMenuItem>
  );
};

export const ContactsMenu = () => {
  const translate = useTranslate();
  const { onClose } = useMenu("ContactsMenu");
  return (
    <DropdownMenuItem
      onClick={onClose}
      render={<Link to="/contacts" className="flex items-center gap-2" />}
    >
      <Contact />
      {translate("resources.contacts.name", { smart_count: 2 })}
    </DropdownMenuItem>
  );
};

export const AgentsMenu = () => {
  const { onClose } = useMenu("AgentsMenu");
  return (
    <DropdownMenuItem
      onClick={onClose}
      render={<Link to="/agents" className="flex items-center gap-2" />}
    >
      <Bot />
      Agents
    </DropdownMenuItem>
  );
};

export const ProfileMenu = () => {
  const translate = useTranslate();
  const { onClose } = useMenu("ProfileMenu");
  return (
    <DropdownMenuItem
      onClick={onClose}
      render={<Link to="/profile" className="flex items-center gap-2" />}
    >
      <User />
      {translate("crm.profile.title")}
    </DropdownMenuItem>
  );
};

export const ImportFromJsonMenuItem = () => {
  const translate = useTranslate();
  const { onClose } = useMenu("ImportFromJsonMenuItem");
  return (
    <DropdownMenuItem
      onClick={onClose}
      render={<Link to={ImportPage.path} className="flex items-center gap-2" />}
    >
      <Import />
      {translate("crm.header.import_data")}
    </DropdownMenuItem>
  );
};

export const ChangelogMenuItem = () => {
  const translate = useTranslate();
  const { onClose } = useMenu("ChangelogMenuItem");
  return (
    <DropdownMenuItem
      onClick={onClose}
      render={
        <Link to={ChangelogPage.path} className="flex items-center gap-2" />
      }
    >
      <FileText />
      {translate("crm.changelog.title")}
    </DropdownMenuItem>
  );
};
