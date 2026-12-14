import { getTranslations } from "next-intl/server";
import { team } from "../team/team-members";

type FooterTeamProps = {
  className?: string;
  memberClassName?: string;
  roleClassName?: string;
  nameClassName?: string;
};

// Credits as role-over-name pairs. The parent decides how they are laid out.
export default async function FooterTeam({
  className,
  memberClassName,
  roleClassName,
  nameClassName,
}: FooterTeamProps) {
  const t = await getTranslations("AboutPage.who");

  return (
    <ul className={className} aria-label={t("teamLabel")}>
      {team.map(({ name, roleKey }) => (
        <li key={roleKey} className={memberClassName}>
          <span className={`type-mono ${roleClassName ?? ""}`}>
            {t(`roles.${roleKey}`)}
          </span>
          <strong className={nameClassName}>{name}</strong>
        </li>
      ))}
    </ul>
  );
}
