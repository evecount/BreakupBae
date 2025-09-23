import { HeartHandshake } from 'lucide-react';

const Logo = () => {
  return (
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
      <HeartHandshake className="h-6 w-6" />
    </div>
  );
};

export default Logo;
