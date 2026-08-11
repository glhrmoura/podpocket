import Image from 'next/image';

export function PodPocketMark({ className }: { className?: string }) {
  return (
    <Image
      src="/logo.png"
      alt=""
      width={36}
      height={36}
      className={className}
      aria-hidden
      priority
    />
  );
}
