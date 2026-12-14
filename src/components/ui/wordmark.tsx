import Image from "next/image";

export function Wordmark() {
  return (
    <span className="flex items-center gap-2 bg-ink" aria-label="Noshad Metal Works">
      <Image
        src="/copper/nmwlogo.jpg"
        width={432}
        height={432}
        unoptimized
        loading="eager"
        alt=""
        className="h-11 w-14 object-cover mix-blend-multiply brightness-110 contrast-125"
      />
      <span className="flex flex-col gap-1">
        <span className="font-display text-[1.45rem] leading-none tracking-[0.025em]">NOSHAD</span>
        <span className="font-mono text-[0.56rem] leading-none tracking-[0.1em]">METAL WORKS</span>
      </span>
    </span>
  );
}
