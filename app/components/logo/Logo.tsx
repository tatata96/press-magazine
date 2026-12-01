import Image from "next/image";

type LogoProps = {
  className?: string;
};

// Press logotype. Decorative by default; callers add a label where it is the only text.
export default function Logo({ className }: LogoProps) {
  return (
    <Image
      className={className}
      src="/images/logo-text.svg"
      alt=""
      width={1223}
      height={513}
      // The header shows the same file at the top of every page. A lazy copy here makes
      // Next.js report that one as lazy too.
      loading="eager"
    />
  );
}
