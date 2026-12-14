import Image from "next/image";
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Image
      src="/copper/noshad.png"
      width={170}
      height={105}
      unoptimized
      priority
      alt="Noshad Metal Works"
      className={"w-[84px] " + className}
    />
  );
}
